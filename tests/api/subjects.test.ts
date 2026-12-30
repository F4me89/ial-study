import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { randomUUID as uuid } from "node:crypto";
import { learningSessions, tutorConversations, workspaceDocuments } from "../../src/server/db/schema";
import { eq } from "drizzle-orm";
import { makeTestApp, type TestApp } from "./helpers";

// The app shows one subject at a time. Every list is asked for with its subject, and a request
// that names two subjects is refused.

let t: TestApp;
const made: Record<string, { question: string; card: string }> = {};

async function seed(unitId: string, topicId: string) {
  const q = await t.req<any>("POST", "/api/questions", { unitId, topicId, title: `Question in ${unitId}`, marks: 4, contentMd: `Answer this. ${uuid()}` });
  const card = await t.req<any>("POST", "/api/flashcards", { unitId, topicId, front: `Front in ${unitId}`, back: "Back" });
  made[unitId] = { question: q.body.id, card: card.body.card.id };
}

beforeAll(async () => {
  t = await makeTestApp();
  await seed("WMA11", "WMA11:1.1");
  await seed("WMA12", "WMA12:1.1");
  await seed("WBI11", "WBI11:1.1");
});
afterAll(() => t.close());

const get = <T = any>(url: string) => t.req<T>("GET", url);

describe("asking for a list", () => {
  it("needs a subject on every page that covers a whole subject", async () => {
    for (const path of ["dashboard", "progress", "profile", "recommendations", "history", "attempts", "mistakes", "questions", "resources", "documents", "flashcards", "flashcards/queue", "flashcards/stats", "sessions", "tutor/conversations"]) {
      const none = await get(`/api/${path}`);
      expect(none.status, path).toBe(400);
      expect(none.body.code, path).toBe("subject_required");
      expect((await get(`/api/${path}?subjectId=biology`)).status, path).toBe(200);
      expect((await get(`/api/${path}?subjectId=nonsense`)).status, path).toBe(404);
    }
  });

  it("refuses a unit from another subject", async () => {
    for (const path of ["questions", "resources", "flashcards", "attempts", "mistakes", "history"]) {
      const res = await get(`/api/${path}?subjectId=biology&unitId=WMA11`);
      expect(res.status, path).toBe(400);
      expect(res.body.code, path).toBe("mixed_subjects");
    }
    expect((await get("/api/flashcards/queue?unitIds=WMA11,WBI11")).body).toMatchObject({ code: "mixed_subjects", error: expect.stringContaining("Choose one subject at a time") });
    expect((await get("/api/flashcards/queue?topicIds=WMA11:1.1,WBI11:1.1")).body.code).toBe("mixed_subjects");
    expect((await get("/api/flashcards/queue?subjectId=mathematics&kind=mixed")).status).toBe(400);
  });

  it("shows only that subject", async () => {
    const titles = async (subject: string) => (await get(`/api/questions?subjectId=${subject}`)).body.questions.filter((q: any) => q.source === "user").map((q: any) => q.unitId).sort();
    expect(await titles("mathematics")).toEqual(["WMA11", "WMA12"]);
    expect(await titles("biology")).toEqual(["WBI11"]);
    expect(await titles("history")).toEqual([]);

    const cards = async (subject: string) => (await get(`/api/flashcards/queue?subjectId=${subject}&kind=due`)).body.cards.map((c: any) => c.unitId).sort();
    expect(await cards("mathematics")).toEqual(["WMA11", "WMA12"]);
    expect(await cards("biology")).toEqual(["WBI11"]);

    const dash = (await get("/api/dashboard?subjectId=biology")).body;
    expect(dash.units.every((u: any) => u.subjectId === "biology")).toBe(true);
    expect(dash.flashcards.new).toBe(1);
    const progress = (await get("/api/progress?subjectId=mathematics")).body;
    expect(progress.map((u: any) => u.unitId).sort()).toEqual(["WMA11", "WMA12", "WMA13", "WMA14", "WME01", "WST01"]);
  });
});

describe("choosing which subjects are visible", () => {
  it("saves the list, and refuses an empty one and unknown subjects", async () => {
    expect((await get("/api/settings")).body["study.visibleSubjects"]).toBeUndefined();
    const set = (value: unknown) => t.req<any>("PATCH", "/api/settings", { "study.visibleSubjects": value });
    expect((await set([])).status).toBe(400);
    expect((await set(["alchemy"])).status).toBe(400);
    expect((await set(["biology", "history"])).status).toBe(200);
    expect((await get("/api/settings")).body["study.visibleSubjects"]).toEqual(["biology", "history"]);
    // Hiding a subject only leaves it out of the menu. Its work stays.
    expect((await get("/api/flashcards?subjectId=mathematics")).body.total).toBeGreaterThan(0);
  });
});

describe("the one suggested topic on Home", () => {
  const suggested = async (subject: string) => (await get(`/api/dashboard?subjectId=${subject}`)).body.suggestedTopic;

  it("is the first topic, then the next one not started, in the unit with the nearest exam", async () => {
    expect(await suggested("business")).toMatchObject({ unitId: "WBS11", topicId: "WBS11:1.1.1", reason: "The first topic in Unit 1." });
    await t.req("POST", `/api/topics/${encodeURIComponent("WBS11:1.1.1")}/lesson-events`, { type: "completed" });
    const next = await suggested("business");
    expect(next.unitId).toBe("WBS11");
    expect(next.topicId).not.toBe("WBS11:1.1.1");
    expect(next.reason).toBe("The next topic in Unit 1 you have not started.");
    await t.req("PATCH", "/api/units/WBS13", { examDate: new Date(Date.now() + 40 * 86_400_000).toISOString().slice(0, 10) });
    expect((await suggested("business")).unitId).toBe("WBS13");
    await t.req("PATCH", "/api/units/WBS13", { examDate: null });
  });

  it("never guesses a History option", async () => {
    expect(await suggested("history")).toBeNull();
    await t.req("PATCH", "/api/units/WHI01", { selectedOption: "1B" });
    expect((await suggested("history")).unitId).toBe("WHI01");
    await t.req("PATCH", "/api/units/WHI01", { selectedOption: null });
  });
});

describe("making something", () => {
  it("refuses sets, sessions and practice across two subjects, and allows two units of one", async () => {
    const mixedSet = await t.req<any>("POST", "/api/documents", { kind: "questions", questionIds: [made.WMA11.question, made.WBI11.question], mode: "practice" });
    expect(mixedSet).toMatchObject({ status: 400, body: { code: "mixed_subjects" } });
    expect(await t.req<any>("POST", "/api/practice", { unitIds: ["WMA11", "WBI11"], count: 2 })).toMatchObject({ status: 400, body: { code: "mixed_subjects" } });
    expect(await t.req<any>("POST", "/api/sessions", { mode: "practice", unitIds: ["WMA11", "WBI11"] })).toMatchObject({ status: 400, body: { code: "mixed_subjects" } });
    expect(await t.req<any>("POST", "/api/sessions", { mode: "practice", subjectId: "biology", unitIds: ["WMA11"] })).toMatchObject({ status: 400, body: { code: "mixed_subjects" } });

    const set = await t.req<any>("POST", "/api/documents", { kind: "questions", questionIds: [made.WMA11.question, made.WMA12.question], mode: "practice" });
    expect(set.status).toBe(200);
    expect(set.body.document.unitId).toBeNull();
    // It has no single unit, and is still filed under its subject.
    expect((await get("/api/documents?subjectId=mathematics")).body.map((d: any) => d.id)).toContain(set.body.document.id);
    expect((await get("/api/documents?subjectId=biology")).body.map((d: any) => d.id)).not.toContain(set.body.document.id);
    const opened = (s: string) => get(`/api/history?subjectId=${s}&type=document.opened`).then((r) => r.body.map((e: any) => e.refId));
    expect(await opened("mathematics")).toContain(set.body.document.id);
    expect(await opened("biology")).not.toContain(set.body.document.id);
  });

  it("keeps a session's work in the session's subject", async () => {
    const session = await t.req<any>("POST", "/api/sessions", { mode: "practice", unitIds: ["WBI11"] });
    expect(session.body.subjectId).toBe("biology");
    const other = await t.req<any>("POST", "/api/documents", { kind: "questions", questionIds: [made.WMA11.question], mode: "practice", sessionId: session.body.id });
    expect(other).toMatchObject({ status: 400, body: { code: "mixed_subjects" } });
    expect((await get("/api/sessions?subjectId=biology")).body).toHaveLength(1);
    expect((await get("/api/sessions?subjectId=mathematics")).body).toHaveLength(0);
  });

  it("counts new flashcards per subject", async () => {
    await t.req("PATCH", "/api/settings", { "flashcards.newPerDay": 1 });
    await t.req("POST", `/api/flashcards/${made.WBI11.card}/review`, { rating: 4 });
    const fresh = async (s: string) => (await get(`/api/flashcards/queue?subjectId=${s}`)).body.cards.filter((c: any) => c.state === 0).length;
    expect(await fresh("biology")).toBe(0);
    expect(await fresh("mathematics")).toBe(1);
    const stats = async (s: string) => (await get(`/api/flashcards/stats?subjectId=${s}`)).body.reviewedToday;
    expect(await stats("biology")).toBe(1);
    expect(await stats("mathematics")).toBe(0);
  });
});

describe("the tutor", () => {
  it("knows one subject's results and refuses a page from another", async () => {
    const conv = (await t.req<any>("POST", "/api/tutor/conversations", { subjectId: "biology" })).body;
    t.fake.next("Hello.");
    await t.req("POST", `/api/tutor/conversations/${conv.id}/messages`, { text: "Hi", clientId: uuid(), context: { screen: "Home", subjectId: "biology" } });
    const params = t.fake.calls.at(-1)!.params as any;
    expect(params.system[0].text).toContain("This conversation is about Biology only");
    const context = params.messages.find((m: any) => m.role === "system").content;
    expect(context).toContain("Learning profile for Biology");
    expect(context).not.toMatch(/\bP1\b|\bWMA/);

    const calls = t.fake.calls.length;
    const wrong = await t.req("POST", `/api/tutor/conversations/${conv.id}/messages`, { text: "And this?", clientId: uuid(), context: { screen: "P1", questionId: made.WMA11.question } });
    expect(wrong.raw).toContain("mixed_subjects");
    expect(t.fake.calls.length).toBe(calls);
    expect(await t.req<any>("POST", "/api/tutor/conversations", { subjectId: "biology", unitId: "WMA11" })).toMatchObject({ status: 400, body: { code: "mixed_subjects" } });
    expect((await get("/api/tutor/conversations?subjectId=mathematics")).body).toHaveLength(0);
    expect((await get("/api/tutor/conversations?subjectId=biology")).body).toHaveLength(1);
  });
});

describe("work from before subjects were kept apart", () => {
  it("stays reachable", async () => {
    const now = new Date();
    t.db.insert(learningSessions).values({ id: "old-mixed", mode: "practice", title: "Old mixed session", subjectId: null, unitIds: ["WMA11", "WBI11"], topicIds: [], status: "completed", startedAt: now, lastActivityAt: now }).run();
    t.db.insert(workspaceDocuments).values({ id: "old-notebook", title: "Old notebook", kind: "notebook", unitId: null }).run();
    t.db.insert(tutorConversations).values({ id: "old-chat", title: "Old chat", model: "x", systemPrompt: "x" }).run();
    for (const s of ["mathematics", "biology"]) {
      expect((await get(`/api/sessions?subjectId=${s}`)).body.map((x: any) => x.id)).toContain("old-mixed");
      expect((await get(`/api/sessions?subjectId=${s}&status=active`)).body.map((x: any) => x.id)).not.toContain("old-mixed");
      expect((await get(`/api/documents?subjectId=${s}`)).body.map((x: any) => x.id)).toContain("old-notebook");
      expect((await get(`/api/tutor/conversations?subjectId=${s}`)).body.map((x: any) => x.id)).toContain("old-chat");
    }
    expect((await get("/api/sessions?subjectId=history")).body.map((x: any) => x.id)).not.toContain("old-mixed");
    // The old chat joins the subject it is next used in.
    t.fake.next("Yes.");
    await t.req("POST", "/api/tutor/conversations/old-chat/messages", { text: "Still there?", clientId: uuid(), context: { screen: "Home", subjectId: "mathematics" } });
    expect(t.db.select().from(tutorConversations).where(eq(tutorConversations.id, "old-chat")).get()!.subjectId).toBe("mathematics");
  });
});

describe("the chosen subject", () => {
  it("is remembered in settings", async () => {
    expect((await t.req("PATCH", "/api/settings", { "study.subject": "business" })).status).toBe(200);
    expect((await get("/api/settings")).body["study.subject"]).toBe("business");
    expect((await t.req("PATCH", "/api/settings", { "study.subject": "mixed" })).status).toBe(400);
  });
});
