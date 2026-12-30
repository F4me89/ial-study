import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { makeTestApp, multipart, parseSse, PNG_1PX, type TestApp } from "./helpers";
import { eq } from "drizzle-orm";
import { aiUsage, attempts, tutorMessages } from "../../src/server/db/schema";
import { seedPearsonCatalogue } from "../../src/server/services/catalogue";
import type { FileStorage } from "../../src/server/services/storage";
import type { ApiResponse } from "../../src/server/ai/service";
import type { Catalogue } from "../../src/shared/pearson/types";
import catalogueJson from "../../src/shared/pearson/catalogue.json";

// What makes the AI cheap: what is cached, what is sent once, and what it all cost.
// The AI and Pearson are stand-ins, as in the other tests.

const CAT = catalogueJson as unknown as Catalogue;
const maths = CAT.sittings.find((s) => s.unit === "WMA11" && s.ms && s.er && s.questions.filter((q) => q.er && q.ms).length > 1)!;

let t: TestApp;
beforeAll(async () => {
  t = await makeTestApp();
  seedPearsonCatalogue(t.db, { version: "test", base: CAT.base, sittings: [maths], locked: [] });
  const pages = new Map([maths.qp, maths.ms!, maths.er!].map((d) => [CAT.base + d.path, d.pages]));
  (t.ctx.storage as FileStorage).fetcher = async (url) => {
    const n = pages.get(url);
    if (!n) return { ok: false, status: 404, contentType: "text/html", data: new Uint8Array() };
    const doc = await PDFDocument.create();
    for (let i = 0; i < n; i++) doc.addPage([595, 842]);
    return { ok: true, status: 200, contentType: "application/pdf", data: new Uint8Array(await doc.save()) };
  };
});
afterAll(() => t.close());

const uuid = () => crypto.randomUUID();
const last = () => t.fake.calls.at(-1)!.params as any;

async function image(n: number): Promise<string> {
  const mp = multipart({}, { name: "page.png", type: "image/png", data: Buffer.concat([PNG_1PX, Buffer.from([n])]) });
  const res = await t.app.inject({ method: "POST", url: "/api/files", payload: mp.payload, headers: { ...mp.headers, cookie: t.cookie, "x-ial-client": "1" } });
  return res.json().id;
}

const officialQuestions = async () => {
  const list = await t.req<any>("GET", "/api/questions?unitId=WMA11&source=official&limit=200");
  return maths.questions.filter((q) => q.er && q.ms).map((q) => list.body.questions.find((r: any) => r.questionNumber === q.n));
};

const marking = (awarded: number, available: number) => ({
  marksAvailable: available, marksAwarded: awarded, resultLabel: "partially_correct", confidence: "high", uncertainty: "", levelAwarded: "", parts: [], whatWasCorrect: [], whatWasIncorrect: [], marksLost: [],
  criteriaApplied: "Mark scheme", howToImprove: [], modelAnswer: "4", examAdvice: [], mistakes: [], flashcards: [],
});
const reading = (diagrams: string[] = []) => ({ lines: [{ part: "(a)", text: "x = 4", confidence: "high", note: "" }], diagrams, unclear: [], overallConfidence: "high", blank: false });

/** An answer in handwriting, handed in but not read yet. */
async function handwritten(questionId: string) {
  const { id } = (await t.req<any>("POST", "/api/attempts", { questionId, typedAnswer: "x" })).body;
  t.db.update(attempts).set({ typedAnswer: null, imageFileIds: [await image(1)], transcriptionStatus: "pending" }).run();
  return id as string;
}

describe("the tutor's history", () => {
  const say = async (conv: string, text: string, context: Record<string, unknown>, reply: ApiResponse["content"] = [{ type: "text", text: `Reply to ${text}` }], usage: ApiResponse["usage"] = {}) => {
    t.fake.next(() => ({ model: "claude-sonnet-5-5", content: reply, stop_reason: "end_turn", usage }));
    const res = await t.req("POST", `/api/tutor/conversations/${conv}/messages`, { text, clientId: uuid(), context: { screen: "Question", unitId: "WMA11", ...context } });
    expect(parseSse(res.raw).at(-1)!.event, res.raw).toBe("done");
    return last();
  };
  const start = async () => (await t.req<any>("POST", "/api/tutor/conversations", { unitId: "WMA11" })).body.id as string;
  const thinking = (n: number): ApiResponse["content"] => [{ type: "thinking", thinking: "", signature: `sig${n}` }, { type: "text", text: `Reply ${n}` }];
  const count = (p: any, type: string) => JSON.stringify(p.messages).split(`"type":"${type}"`).length - 1;
  /** The messages up to and including the last cache marker inside them, without the markers. */
  const upToMarkers = (p: any) => {
    const out: string[] = [];
    const seen: unknown[] = [];
    for (const m of p.messages) {
      if (!Array.isArray(m.content)) {
        seen.push(m);
        continue;
      }
      for (const { cache_control, ...b } of m.content) {
        seen.push([m.role, b]);
        if (cache_control) out.push(JSON.stringify(seen));
      }
    }
    return out;
  };
  const allOf = (p: any) => JSON.stringify(p.messages.flatMap((m: any) => (Array.isArray(m.content) ? m.content.map(({ cache_control, ...b }: any) => [m.role, b]) : [m])));

  it("is cached for an hour, and each request starts with all of the one before", async () => {
    const conv = await start();
    const one = await say(conv, "First", {}, thinking(1));
    expect(one.cache_control).toEqual({ type: "ephemeral", ttl: "1h" });
    expect(one.system[0].cache_control).toEqual({ type: "ephemeral", ttl: "1h" });
    const two = await say(conv, "Second", {}, thinking(2));
    const three = await say(conv, "Third", {});
    expect(allOf(two).startsWith(allOf(one).slice(0, -1))).toBe(true);
    expect(allOf(three).startsWith(allOf(two).slice(0, -1))).toBe(true);
    expect(JSON.stringify(three.messages)).toContain("sig1");
  });

  it("carries only the newest picture of the working, and keeps the part before it in the cache", async () => {
    const conv = await start();
    const [q] = await officialQuestions();
    const first = await say(conv, "Is this right?", { questionId: q.id, imageFileIds: [await image(1)] }, thinking(1));
    // The question's pages and the working, with a marker between them so the pages stay cached.
    expect([count(first, "document"), count(first, "image")]).toEqual([1, 1]);
    expect(first.messages[1].content).toContain("saying in one to three lines what you read in it");
    const second = await say(conv, "Why?", { questionId: q.id }, thinking(2));
    expect([count(second, "document"), count(second, "image")]).toEqual([1, 1]);
    expect(JSON.stringify(second.messages)).toContain("sig1");

    const third = await say(conv, "And now?", { questionId: q.id, imageFileIds: [await image(2)] }, thinking(3));
    expect([count(third, "document"), count(third, "image")]).toEqual([1, 1]);
    expect(JSON.stringify(third.messages)).toContain("A picture of my working was attached here.");
    // Thinking written while the old picture was there is no longer valid without it.
    expect(JSON.stringify(third.messages)).not.toContain("sig");
    // Everything up to the marker before the old picture is still sent as it was.
    const kept = upToMarkers(second);
    expect(kept).toHaveLength(1);
    expect(allOf(third).startsWith(kept[0].slice(0, -1))).toBe(true);
    const marks = JSON.stringify(third).split("cache_control").length - 1;
    expect(marks).toBeLessThanOrEqual(4);

    const same = await say(conv, "Look again", { questionId: q.id, imageFileIds: [await image(2)] });
    expect(count(same, "image")).toBe(1);
    expect(JSON.stringify(same.messages)).toContain("My working is the same as in the last picture of it.");
    expect(JSON.stringify(same.messages)).toContain("sig3");
  });

  it("sends the question on screen once, and again when the student comes back to it", async () => {
    const conv = await start();
    const [a, b] = await officialQuestions();
    const told = (p: any) => p.messages.filter((m: any) => m.role === "system").at(-1).content;
    expect(told(await say(conv, "One", { questionId: a.id }))).toContain("Question on screen:");
    const again = await say(conv, "Two", { questionId: a.id });
    expect(told(again)).not.toContain("Question on screen:");
    expect(told(again)).toContain("the same as before");
    expect(count(again, "document")).toBe(1);
    const other = await say(conv, "Three", { questionId: b.id });
    expect(count(other, "document")).toBe(1);
    expect(JSON.stringify(other.messages)).toContain("The printed pages of a question were attached here.");
    const back = await say(conv, "Four", { questionId: a.id });
    expect(count(back, "document")).toBe(1);
    expect(told(back)).toContain("Question on screen:");
  });

  it("attaches the question again when the message that carried it failed", async () => {
    const conv = await start();
    const [q] = await officialQuestions();
    t.fake.next(() => new Error("network down"));
    await t.req("POST", `/api/tutor/conversations/${conv}/messages`, { text: "Help", clientId: uuid(), context: { screen: "Question", unitId: "WMA11", questionId: q.id } });
    expect(count(await say(conv, "Help again", { questionId: q.id }), "document")).toBe(1);
  });

  describe("when the chat gets long", () => {
    const size = (n: number) => ({ input_tokens: 1000, cache_read_input_tokens: n - 3000, cache_creation_input_tokens: 1000, output_tokens: 1000 });
    const text = (p: any) => JSON.stringify(p.messages);
    /** Three exchanges about a question, the last of them with this many tokens. */
    const chat = async (tokens: number) => {
      const conv = await start();
      const [q] = await officialQuestions();
      const context = { questionId: q.id, imageFileIds: [await image(1)] };
      await say(conv, "First", context, thinking(1));
      await say(conv, "Second", context, thinking(2));
      return { conv, context, before: await say(conv, "Third", context, thinking(3), size(tokens)) };
    };
    const hourLater = (conv: string) =>
      t.db.select().from(tutorMessages).where(eq(tutorMessages.conversationId, conv)).all().forEach((m) =>
        t.db.update(tutorMessages).set({ createdAt: new Date(m.createdAt.getTime() - 3_600_000) }).where(eq(tutorMessages.id, m.id)).run());

    it("goes on in full below the limit, and for less long once the cache is over", async () => {
      const { conv, context } = await chat(59_000);
      const calls = t.fake.calls.length;
      expect(text(await say(conv, "Fourth", context, undefined, size(19_000)))).toContain("Reply 1");
      hourLater(conv);
      expect(text(await say(conv, "Fifth", context))).toContain("Reply 1");
      expect(t.fake.calls.length).toBe(calls + 2);
    });

    it("asks for a summary from the cache, then sends that and the last two exchanges", async () => {
      const { conv, context, before } = await chat(61_000);
      const calls = t.fake.calls.length;
      t.fake.next("The student solves a quadratic. Sign error fixed.");
      const after = await say(conv, "Fourth", context, thinking(4));
      expect(t.fake.calls.length).toBe(calls + 2);

      // The request for the summary starts with the whole request before it, and has the same settings.
      const asked = t.fake.calls[calls].params as any;
      expect(allOf(asked).startsWith(allOf(before).slice(0, -1))).toBe(true);
      expect([asked.system, asked.output_config, asked.thinking, asked.cache_control]).toEqual([before.system, before.output_config, before.thinking, before.cache_control]);
      expect(text(asked)).toContain("Write that summary now");

      expect(after.messages.map((m: any) => m.role)).toEqual(["user", "system"]);
      const [recap] = after.messages[0].content;
      expect(recap.text).toContain("Sign error fixed.");
      expect(recap.text).toContain("Student: Second\n\nTutor: Reply 2\n\nStudent: Third\n\nTutor: Reply 3");
      expect(recap.text).not.toContain("First");
      // What the summary cannot hold goes along again.
      expect([count(after, "document"), count(after, "image")]).toEqual([1, 1]);
      expect(after.messages[1].content).toContain("Question on screen:");
      expect(after.messages[1].content).toContain("Learning profile");
      expect(text(after)).not.toContain("sig");

      // The next message builds on it, and the student still sees every message.
      const next = await say(conv, "Fifth", context);
      expect(allOf(next).startsWith(allOf(after).slice(0, -1))).toBe(true);
      expect(text(next)).toContain("the same as before");
      expect([count(next, "document"), count(next, "image")]).toEqual([1, 1]);
      const seen = (await t.req<any>("GET", `/api/tutor/conversations/${conv}`)).body.messages.map((m: any) => m.text);
      expect(seen).toEqual(["First", "Reply 1", "Second", "Reply 2", "Third", "Reply 3", "Fourth", "Reply 4", "Fifth", "Reply to Fifth"]);
    });

    it("writes the summary from the words alone once the cache is over or the model has changed", async () => {
      for (const change of ["hour", "model"]) {
        const { conv, context } = await chat(21_000);
        if (change === "hour") hourLater(conv);
        else t.ctx.config.tutorModel = "claude-haiku-5-5";
        try {
          const calls = t.fake.calls.length;
          t.fake.next("Notes.");
          const after = await say(conv, "Fourth", context);
          const asked = t.fake.calls[calls].params as any;
          expect(asked.model).toBe(change === "hour" ? "claude-sonnet-5-5" : "claude-haiku-5-5");
          expect(after.model).toBe(asked.model);
          expect(asked.cache_control).toBeUndefined();
          expect(asked.output_config.effort).toBe("low");
          expect([count(asked, "document"), count(asked, "image")]).toEqual([0, 0]);
          expect(asked.messages[0].content).toContain("Student: First\n\nTutor: Reply 1");
          expect(after.messages[0].content[0].text).toContain("Notes.");
        } finally {
          t.ctx.config.tutorModel = null;
        }
      }
    });

    it("builds a second summary on the first", async () => {
      const { conv, context } = await chat(61_000);
      t.fake.next("Notes one.");
      await say(conv, "Fourth", context, undefined, size(21_000));
      hourLater(conv);
      const calls = t.fake.calls.length;
      t.fake.next("Notes two.");
      const after = await say(conv, "Fifth", context);
      expect(JSON.stringify(t.fake.calls[calls].params)).toContain("Notes one.");
      expect(after.messages[0].content[0].text).toContain("Notes two.");
      expect(text(after)).not.toContain("Notes one.");
    });

    it("sends the chat in full when the summary fails, and does not pay twice when the message fails", async () => {
      const { conv, context } = await chat(61_000);
      t.fake.next(() => new Error("overloaded"));
      expect(text(await say(conv, "Fourth", context, undefined, size(61_000)))).toContain("Reply 1");

      t.fake.next("Notes to keep.");
      t.fake.next(() => new Error("network down"));
      const failed = await t.req("POST", `/api/tutor/conversations/${conv}/messages`, { text: "Fifth", clientId: uuid(), context: { screen: "Question", unitId: "WMA11", ...context } });
      expect(parseSse(failed.raw).at(-1)!.event).toBe("error");
      const calls = t.fake.calls.length;
      const again = await say(conv, "Fifth again", context);
      expect(t.fake.calls.length).toBe(calls + 1);
      expect(again.messages[0].content[0].text).toContain("Notes to keep.");
      expect(again.messages.map((m: any) => m.role)).toEqual(["user", "system"]);
    });
  });
});

describe("marking", () => {
  it("waits for the student to confirm the reading, even when the AI is sure of it", async () => {
    const [q] = await officialQuestions();
    const id = await handwritten(q.id);
    t.fake.next(reading());
    expect((await t.req<any>("POST", `/api/attempts/${id}/transcribe`)).status).toBe(200);
    expect((await t.req<any>("GET", `/api/attempts/${id}`)).body.attempt.transcriptionStatus).toBe("needs_review");
    const calls = t.fake.calls.length;
    const early = await t.req<any>("POST", `/api/attempts/${id}/mark`);
    expect([early.status, early.body.code]).toEqual([409, "transcription_unconfirmed"]);
    expect(t.fake.calls.length).toBe(calls);
  });

  it("uses medium effort, no examiner report, and pictures only for drawings", async () => {
    const [q] = await officialQuestions();
    const mark = async (diagrams: string[]) => {
      const id = await handwritten(q.id);
      t.fake.next(reading(diagrams));
      await t.req("POST", `/api/attempts/${id}/transcribe`);
      await t.req("POST", `/api/attempts/${id}/transcription`, { lines: [{ part: "(a)", text: "x = 4" }] });
      t.fake.next(marking(1, q.marks));
      expect((await t.req("POST", `/api/attempts/${id}/mark`)).status).toBe(200);
      return last();
    };
    const plain = await mark([]);
    expect(plain.output_config.effort).toBe("medium");
    expect(JSON.stringify(plain)).not.toContain("Examiner report");
    expect(JSON.stringify(plain.messages)).toContain("Mark scheme pages");
    expect(JSON.stringify(plain.messages)).not.toContain('"type":"image"');
    expect(JSON.stringify((await mark(["A sketch of a parabola"])).messages)).toContain('"type":"image"');
  });

  it("can be done again with the stronger model, and keeps the first result", async () => {
    const [q] = await officialQuestions();
    const { id } = (await t.req<any>("POST", "/api/attempts", { questionId: q.id, typedAnswer: "x = 4" })).body;
    t.fake.next(marking(1, q.marks));
    await t.req("POST", `/api/attempts/${id}/mark`);
    expect(last().model).toBe("claude-sonnet-5-5");
    t.fake.next(marking(2, q.marks), { model: "claude-opus-5-6" });
    const again = await t.req<any>("POST", `/api/attempts/${id}/mark`, { stronger: true });
    expect(again.body).toMatchObject({ marksAwarded: 2, model: "claude-opus-5-6" });
    expect([last().model, last().output_config.effort]).toEqual(["claude-opus-5-6", "high"]);
    const detail = (await t.req<any>("GET", `/api/attempts/${id}`)).body;
    expect(detail.marking.marksAwarded).toBe(2);
    expect(detail.earlierMarkings).toEqual([expect.objectContaining({ model: "claude-sonnet-5-5", marksAwarded: 1 })]);
    expect(detail.attempt.marksAwarded).toBe(2);
    // 100 tokens in and 50 out: $0.0007 with Sonnet 5.5 and $0.0014 with Opus 5.6.
    expect(detail.costUsd).toBeCloseTo(0.0021);
  });

  it("says so when the AI's answer does not have the right shape", async () => {
    const [q] = await officialQuestions();
    const { id } = (await t.req<any>("POST", "/api/attempts", { questionId: q.id, typedAnswer: "x = 4" })).body;
    t.fake.next("{", { stopReason: "schema_enforcement_failed" });
    const res = await t.req<any>("POST", `/api/attempts/${id}/mark`);
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.error).toMatch(/did not match the expected format/);
  });
});

describe("examiner tips", () => {
  const tips = { found: true, didWell: ["(a) Most found the gradient."], lostMarks: ["(b) Many forgot the constant."], advice: ["Write + c."] };

  it("read the report only when asked, once per question", async () => {
    const [, q] = await officialQuestions();
    const before = (await t.req<any>("GET", `/api/questions/${q.id}`)).body;
    expect(before).toMatchObject({ examinerTips: null, canWriteTips: true });
    const calls = t.fake.calls.length;
    t.fake.next(tips);
    const made = await t.req<any>("POST", `/api/questions/${q.id}/examiner-tips`);
    expect(made.body).toEqual({ ...tips, model: "claude-sonnet-5-5" });
    expect(last().output_config.effort).toBe("low");
    expect(last().messages[0].content.filter((b: any) => b.type === "document").map((b: any) => b.title)).toEqual([expect.stringMatching(/^Question /), "Examiner report"]);
    expect((await t.req<any>("POST", `/api/questions/${q.id}/examiner-tips`)).body).toEqual(made.body);
    expect(t.fake.calls.length).toBe(calls + 1);
    expect((await t.req<any>("GET", `/api/questions/${q.id}`)).body.examinerTips).toEqual(made.body);
  });

  it("are not offered for a question without a report", async () => {
    const own = (await t.req<any>("POST", "/api/questions", { unitId: "WMA11", title: "Mine", marks: 2, contentMd: "Solve x = 1", markSchemeMd: "A1" })).body;
    expect((await t.req<any>("GET", `/api/questions/${own.id}`)).body.canWriteTips).toBe(false);
    expect((await t.req("POST", `/api/questions/${own.id}/examiner-tips`)).status).toBe(400);
  });
});

describe("what the AI costs", () => {
  it("adds up the month, the average per question, and requests from before costs were kept", async () => {
    t.db.delete(aiUsage).run();
    const [q] = await officialQuestions();
    const { id } = (await t.req<any>("POST", "/api/attempts", { questionId: q.id, typedAnswer: "x = 4" })).body;
    t.fake.next(() => ({
      model: "claude-sonnet-5-5",
      content: [{ type: "text", text: JSON.stringify(marking(1, q.marks)) }],
      stop_reason: "end_turn",
      usage: { input_tokens: 10_000, output_tokens: 2_000, cache_read_input_tokens: 100_000, cache_creation_input_tokens: 10_000, cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: 10_000 } },
    }));
    await t.req("POST", `/api/attempts/${id}/mark`);
    const row = { feature: "tutor", inputTokens: 1_000_000, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 };
    t.db.insert(aiUsage).values([
      { ...row, id: uuid(), model: "claude-sonnet-5-5", createdAt: new Date() },
      { ...row, id: uuid(), model: "a-model-without-a-price", createdAt: new Date() },
      { ...row, id: uuid(), model: "claude-sonnet-5-5", createdAt: new Date(Date.now() - 400 * 86_400_000) },
    ] as never).run();
    const since = new Date(Date.now() - 3_600_000).toISOString();
    const { body } = await t.req<any>("GET", `/api/ai/usage?since=${encodeURIComponent(since)}&subjectId=mathematics`);
    // Marking: 0.02 in, 0.02 out, 0.01 from the cache, 0.04 into the one-hour cache. Tutor: 2.00.
    expect(body.perAnswer).toEqual({ averageUsd: expect.closeTo(0.09), answers: 1 });
    expect(body.totalUsd).toBeCloseTo(2.09);
    expect(body.requests).toBe(3);
    expect(body.unpriced).toEqual(["a-model-without-a-price"]);
    expect(body.questions).toEqual([{ questionId: q.id, title: q.title, unit: "P1", costUsd: expect.closeTo(0.09), requests: 1 }]);
    expect(body.features.find((f: any) => f.model === "a-model-without-a-price").costUsd).toBeNull();
    expect((await t.req<any>("GET", `/api/ai/usage?since=${encodeURIComponent(since)}&subjectId=biology`)).body.questions).toEqual([]);
    expect((await t.req<any>("GET", "/api/ai/usage")).status).toBe(200);
  });
});
