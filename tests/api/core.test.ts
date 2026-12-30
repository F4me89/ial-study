import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { LOCAL, makeTestApp, type TestApp } from "./helpers";

let t: TestApp;
beforeAll(async () => {
  t = await makeTestApp();
});
afterAll(async () => {
  await t.close();
});

// The iPad-only version has no sign-in and keeps backups as files on the device.
describe.skipIf(LOCAL)("auth", () => {
  it("rejects requests without a session", async () => {
    const res = await t.app.inject({ method: "GET", url: "/api/curriculum" });
    expect(res.statusCode).toBe(401);
  });

  it("rejects mutating requests without the client header", async () => {
    const res = await t.app.inject({ method: "POST", url: "/api/sessions", headers: { cookie: t.cookie }, payload: {} });
    expect(res.statusCode).toBe(403);
  });

  it("refuses a second account and rejects a wrong password", async () => {
    const again = await t.req("POST", "/api/auth/setup", { username: "other", password: "something long" });
    expect(again.status).toBe(409);
    const bad = await t.req("POST", "/api/auth/login", { username: "student", password: "wrong password" });
    expect(bad.status).toBe(401);
    const ok = await t.req("POST", "/api/auth/login", { username: "student", password: "correct horse" });
    expect(ok.status).toBe(200);
  });
});

describe("curriculum", () => {
  it("lists the subjects with the right units", async () => {
    const { body } = await t.req<any>("GET", "/api/curriculum");
    expect(body.subjects.map((s: any) => s.id)).toEqual(["mathematics", "further-mathematics", "history", "business", "biology", "chemistry", "physics", "english-literature", "german", "french", "geography"]);
    const maths = body.subjects[0].units.map((u: any) => u.shortCode);
    expect(maths).toEqual(["P1", "P2", "P3", "P4", "S1", "M1"]);
    const fm = body.subjects[1].units;
    expect(fm.map((u: any) => u.shortCode)).toEqual(["FP1", "FP2", "FP3", "S2", "M2", "D1"]);
    expect(fm.find((u: any) => u.shortCode === "D1").status).toBe("included");
    expect(fm.find((u: any) => u.shortCode === "FP1").status).toBe("included");
    // FP2 and FP3 start as "Maybe" until the student confirms the sixth unit.
    expect(fm.filter((u: any) => u.status === "optional").map((u: any) => u.shortCode)).toEqual(["FP2", "FP3"]);
    expect(body.warnings).toEqual([expect.stringMatching(/confirm whether you are taking FP2 and FP3/)]);
    const bio = body.subjects[4].units;
    expect(bio.map((u: any) => u.id)).toEqual(["WBI11", "WBI12", "WBI13", "WBI14", "WBI15", "WBI16"]);
    expect(bio.every((u: any) => u.status === "included")).toBe(true);
  });

  it("stops asking once FP2 and FP3 are confirmed", async () => {
    await t.req("PATCH", "/api/units/WFM02", { status: "included" });
    await t.req("PATCH", "/api/units/WFM03", { status: "included" });
    const { body } = await t.req<any>("GET", "/api/curriculum");
    expect(body.warnings).toEqual([]);
  });

  it("mentions M3 and S3 when only five Further Mathematics units are chosen", async () => {
    await t.req("PATCH", "/api/units/WFM03", { status: "excluded" });
    const { body } = await t.req<any>("GET", "/api/curriculum");
    expect(body.warnings).toEqual([expect.stringMatching(/six units \(5 selected\).*M3 or S3/)]);
    await t.req("PATCH", "/api/units/WFM03", { status: "included" });
  });

  it("warns when unit choices break the qualification rules", async () => {
    await t.req("PATCH", "/api/units/WDM11", { status: "excluded" });
    const { body } = await t.req<any>("GET", "/api/curriculum");
    expect(body.warnings.join(" ")).toMatch(/six units/);
    await t.req("PATCH", "/api/units/WDM11", { status: "included" });
  });

  it("warns about option pairs the History specification forbids", async () => {
    await t.req("PATCH", "/api/units/WHI01", { selectedOption: "1B" });
    await t.req("PATCH", "/api/units/WHI02", { selectedOption: "1C" });
    let { body } = await t.req<any>("GET", "/api/curriculum");
    expect(body.warnings).toContainEqual(expect.stringMatching(/Unit 1 option 1B and Unit 2 option 1C cannot be taken together/));
    await t.req("PATCH", "/api/units/WHI02", { selectedOption: "1A" });
    ({ body } = await t.req<any>("GET", "/api/curriculum"));
    expect(body.warnings.join(" ")).not.toMatch(/History/);
    await t.req("PATCH", "/api/units/WHI01", { selectedOption: null });
    await t.req("PATCH", "/api/units/WHI02", { selectedOption: null });
  });

  it("validates History option choices", async () => {
    const bad = await t.req("PATCH", "/api/units/WHI03", { selectedOption: "9Z" });
    expect(bad.status).toBe(400);
    const ok = await t.req<any>("PATCH", "/api/units/WHI03", { selectedOption: "1B" });
    expect(ok.body.selectedOption).toBe("1B");
    const unit = await t.req<any>("GET", "/api/units/WHI03");
    const inScope = unit.body.topics.filter((x: any) => x.inScope).map((x: any) => x.id);
    expect(inScope).toContain("WHI03:1B.1");
    expect(inScope).not.toContain("WHI03:1A");
  });

  it("lets the student add and delete their own topics", async () => {
    const added = await t.req<any>("POST", "/api/units/WHI01/topics", { title: "My key topic", parentId: "WHI01:1A" });
    expect(added.status).toBe(200);
    expect(added.body.source).toBe("user");
    const specDelete = await t.req("DELETE", "/api/topics/WST01:1.1");
    expect(specDelete.status).toBe(400);
    const del = await t.req("DELETE", `/api/topics/${encodeURIComponent(added.body.id)}`);
    expect(del.status).toBe(200);
  });
});

describe("question bank", () => {
  it("keeps questions inside their unit", async () => {
    const wrong = await t.req<any>("POST", "/api/questions", { unitId: "WST02", topicId: "WST01:2.1", title: "Mixed up", marks: 4, contentMd: "x" });
    expect(wrong.status).toBe(400);
    const ok = await t.req<any>("POST", "/api/questions", { unitId: "WST01", topicId: "WST01:2.1", title: "Mean of a data set", marks: 4, contentMd: "Find the mean of 1, 2, 3. [4]", markSchemeMd: "M1 A1" });
    expect(ok.status).toBe(200);
    expect(ok.body.source).toBe("user");
    const list = await t.req<any>("GET", "/api/questions?unitId=WST01&status=unattempted");
    expect(list.body.questions.map((q: any) => q.id)).toContain(ok.body.id);
    const byTopic = await t.req<any>("GET", "/api/questions?topicId=WST01:2");
    expect(byTopic.body.total).toBeGreaterThan(0);
  });

  it("explains when AI generation is not possible without a key", async () => {
    const t2 = await makeTestApp({ ai: false });
    const res = await t2.req<any>("POST", "/api/questions/generate", { unitId: "WST01", topicIds: [], count: 1 });
    expect(res.status).toBe(503);
    expect(res.body.error).toMatch(/API key/);
    await t2.close();
  });
});

describe("flashcards", () => {
  it("creates, rejects duplicates, queues and reviews", async () => {
    const card = await t.req<any>("POST", "/api/flashcards", { unitId: "WST01", topicId: "WST01:2.1", front: "Define the median", back: "The middle value of ordered data." });
    expect(card.body.status).toBe("created");
    const dup = await t.req<any>("POST", "/api/flashcards", { unitId: "WST01", front: "define the  MEDIAN.", back: "x" });
    expect(dup.body.status).toBe("duplicate");
    const otherUnit = await t.req<any>("POST", "/api/flashcards", { unitId: "WST02", front: "Define the median", back: "y" });
    expect(otherUnit.body.status).toBe("created");
    const wrongTopic = await t.req<any>("POST", "/api/flashcards", { unitId: "WST02", topicId: "WST01:2.1", front: "Another", back: "z" });
    expect(wrongTopic.status).toBe(400);

    const queue = await t.req<any>("GET", "/api/flashcards/queue?kind=due&unitIds=WST01");
    expect(queue.body.cards.length).toBe(1);
    expect(Object.keys(queue.body.cards[0].intervals)).toEqual(["again", "hard", "good", "easy"]);
    expect(queue.body.cards[0].intervals.again).toBe(60_000);
    const reviewed = await t.req<any>("POST", `/api/flashcards/${card.body.card.id}/review`, { rating: 3 });
    expect(reviewed.body.card.reps).toBe(1);
    expect(reviewed.body.card.state).not.toBe(0);
    const stats = await t.req<any>("GET", "/api/flashcards/stats?subjectId=mathematics");
    expect(stats.body.reviewedToday).toBe(1);
  });

  it("adds formula cards from the curriculum without duplicates", async () => {
    const first = await t.req<any>("POST", "/api/flashcards/formula", { unitId: "WBS12" });
    expect(first.body.created).toBeGreaterThan(3);
    const second = await t.req<any>("POST", "/api/flashcards/formula", { unitId: "WBS12" });
    expect(second.body.created).toBe(0);
    expect(second.body.duplicates).toBe(first.body.created);
  });
});

describe("settings and system", () => {
  it("validates settings", async () => {
    expect((await t.req("PATCH", "/api/settings", { "flashcards.retention": 0.5 })).status).toBe(400);
    expect((await t.req("PATCH", "/api/settings", { "flashcards.retention": 0.9 })).status).toBe(200);
    expect((await t.req("PATCH", "/api/settings", { "unknown.key": 1 })).status).toBe(400);
  });

  it("reports and checks the configured model without switching", async () => {
    const before = await t.req<any>("GET", "/api/ai/status");
    expect(before.body.model).toBe("claude-sonnet-5-5");
    const ok = await t.req<any>("POST", "/api/ai/verify");
    expect(ok.body.check.ok).toBe(true);
    t.fake.modelInfo = Object.assign(new Error("not found"), {});
    const bad = await t.req<any>("POST", "/api/ai/verify");
    expect(bad.body.check.ok).toBe(false);
    expect(bad.body.model).toBe("claude-sonnet-5-5");
    t.fake.modelInfo = { id: "claude-sonnet-5-5", display_name: "Claude Sonnet 5.5" };
  });

  it.skipIf(LOCAL)("writes backups and exports an archive", async () => {
    const b = await t.req<any>("POST", "/api/backups");
    expect(b.body.name).toMatch(/^ial-.*\.sqlite$/);
    const list = await t.req<any>("GET", "/api/backups");
    expect(list.body.backups.length).toBe(1);
    const tar = await t.app.inject({ method: "GET", url: "/api/export.tar", headers: { cookie: t.cookie } });
    expect(tar.statusCode).toBe(200);
    expect(tar.rawPayload.subarray(0, 10).toString()).toBe("ial.sqlite");
    expect(tar.rawPayload.subarray(257, 262).toString()).toBe("ustar");
  });
});
