import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { flashcards, topicProgress, units } from "../../src/server/db/schema";
import { builtInCardId, cardsNeedSeeding, seedBuiltInCards } from "../../src/server/services/builtInCards";
import cardsJson from "../../src/shared/cards/cards.json";
import type { BuiltInCards } from "../../src/shared/cards/parse";
import { makeTestApp, type TestApp } from "./helpers";

// The flashcards that come with the app. The student's own cards, reviews, edits and deletions
// must all stay as they are when the cards are added, and when a later version changes them.

const ALL = cardsJson as unknown as BuiltInCards;
const count = (cards: BuiltInCards) => Object.values(cards).flatMap((u) => Object.values(u).flat()).length;

let t: TestApp;
beforeAll(async () => {
  t = await makeTestApp();
});
afterAll(() => t.close());

const get = async (url: string) => (await t.req<any>("GET", url)).body;
const cardOf = (front: string, unitId = "WBI11") => t.db.select().from(flashcards).where(eq(flashcards.id, builtInCardId(unitId, front))).get();

describe("adding the built-in cards", () => {
  let own: { id: string };
  const twin = ALL.WBI11["1.2"][0][0];

  it("adds every card once, and leaves the student's own cards alone", async () => {
    own = (await t.req<any>("POST", "/api/flashcards", { unitId: "WBI11", topicId: "WBI11:1.1", front: "My own card about water", back: "My answer" })).body.card;
    await t.req("POST", `/api/flashcards/${own.id}/review`, { rating: 3 });
    // The student already has a card with the same front as a built-in one.
    await t.req("POST", "/api/flashcards", { unitId: "WBI11", topicId: "WBI11:1.2", front: twin, back: "In my own words" });
    const before = t.db.select().from(flashcards).all();

    expect(cardsNeedSeeding(t.db)).toBe(true);
    expect(seedBuiltInCards(t.db, ALL)).toEqual({ added: count(ALL) - 1, updated: 0, removed: 0 });
    expect(cardsNeedSeeding(t.db)).toBe(false);
    expect(seedBuiltInCards(t.db, ALL)).toEqual({ added: 0, updated: 0, removed: 0 });
    for (const c of before) expect(t.db.select().from(flashcards).where(eq(flashcards.id, c.id)).get()).toEqual(c);
    expect((await get(`/api/flashcards?unitId=WBI11&search=${encodeURIComponent(twin)}`)).cards.map((c: any) => c.source)).toEqual(["manual"]);
  });

  it("shows them in the order of the specification, after the student's own cards", async () => {
    const { cards, total } = await get("/api/flashcards?unitId=WBI11&limit=10");
    expect(total).toBe(count({ WBI11: ALL.WBI11 }) + 1);
    expect(cards.slice(0, 2).map((c: any) => c.source)).toEqual(["manual", "manual"]);
    const [first, second] = ALL.WBI11["1.1"];
    expect(cards.slice(2, 4).map((c: any) => c.front)).toEqual([first[0], second[0]]);
    expect((await get("/api/flashcards?unitId=WBI11&source=built_in&limit=1")).total).toBe(total - 2);
  });
});

describe("what the student did to a card", () => {
  const changed = structuredClone(ALL);
  const [reviewed, edited, deleted, plain, dropped, droppedReviewed] = ALL.WBI11["1.3"].concat(ALL.WBI11["1.4"], ALL.WBI11["1.5"]).map(([f]) => f);
  const each = (fn: (list: [string, string][], i: number) => void) => {
    for (const list of Object.values(changed.WBI11)) for (let i = list.length - 1; i >= 0; i--) fn(list, i);
  };

  it("stays after an update, while untouched cards get the new text", async () => {
    await t.req("POST", `/api/flashcards/${cardOf(reviewed)!.id}/review`, { rating: 4 });
    await t.req("POST", `/api/flashcards/${cardOf(droppedReviewed)!.id}/review`, { rating: 3 });
    await t.req("PATCH", `/api/flashcards/${cardOf(edited)!.id}`, { back: "My better answer" });
    expect((await t.req("DELETE", `/api/flashcards/${cardOf(deleted)!.id}`)).status).toBe(200);
    const due = cardOf(reviewed)!.due;

    each((list, i) => {
      if ([dropped, droppedReviewed].includes(list[i][0])) list.splice(i, 1);
      else if ([reviewed, edited, deleted, plain].includes(list[i][0])) list[i][1] = "New text";
    });
    expect(seedBuiltInCards(t.db, changed)).toEqual({ added: 0, updated: 2, removed: 1 });

    expect(cardOf(reviewed)).toMatchObject({ back: "New text", reps: 1, due });
    expect(cardOf(plain)!.back).toBe("New text");
    expect(cardOf(edited)!.back).toBe("My better answer");
    expect(cardOf(deleted)).toBeUndefined();
    expect(cardOf(dropped)).toBeUndefined();
    expect(cardOf(droppedReviewed)).toBeDefined();
    seedBuiltInCards(t.db, ALL);
    expect(cardOf(deleted)).toBeUndefined();
    expect(cardOf(dropped)).toBeDefined();
  });
});

describe("the daily review", () => {
  it("brings in 20 new cards a day for each subject, the student's own first", async () => {
    const own = (await t.req<any>("POST", "/api/flashcards", { unitId: "WBS12", topicId: "WBS12:2.1.1", front: "My card on plans", back: "Mine" })).body.card;
    expect(await get("/api/flashcards/stats?subjectId=business")).toMatchObject({ dueNow: 0, newToday: 20 });
    const { cards } = await get("/api/flashcards/queue?kind=due&subjectId=business");
    expect(cards).toHaveLength(20);
    expect(cards[0].id).toBe(own.id);
    expect(cards[1].front).toBe(ALL.WBS11["1.1.1"][0][0]);

    await t.req("POST", `/api/flashcards/${own.id}/review`, { rating: 3 });
    expect((await get("/api/flashcards/stats?subjectId=business")).newToday).toBe(19);
    // Another subject has its own 20.
    expect((await get("/api/flashcards/stats?subjectId=further-mathematics")).newToday).toBe(20);
  });

  it("starts with the unit that has the nearest exam", async () => {
    const soon = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
    t.db.update(units).set({ examDate: soon }).where(eq(units.id, "WBS13")).run();
    const { cards } = await get("/api/flashcards/queue?kind=due&subjectId=business");
    expect(cards.length).toBeGreaterThan(10);
    expect(cards.every((c: any) => c.unitId === "WBS13")).toBe(true);
    t.db.update(units).set({ examDate: null }).where(eq(units.id, "WBS13")).run();
  });
});

describe("a review of one unit", () => {
  it("shows cards that are due before new ones, and the student's own new cards before built-in ones", async () => {
    const add = async (front: string) => (await t.req<any>("POST", "/api/flashcards", { unitId: "WMA13", topicId: "WMA13:1.1", front, back: "Mine" })).body.card.id;
    const [due, fresh] = [await add("My due card"), await add("My new card")];
    t.db.update(flashcards).set({ state: 2, reps: 3, due: new Date(Date.now() - 60_000) }).where(eq(flashcards.id, due)).run();
    const { cards } = await get("/api/flashcards/queue?kind=unit&unitIds=WMA13");
    expect(cards.slice(0, 3).map((c: any) => c.id)).toEqual([due, fresh, builtInCardId("WMA13", Object.values(ALL.WMA13)[0][0][0])]);
  });

  it("starts the daily review with topics already begun", async () => {
    t.db.insert(topicProgress).values({ topicId: "WBS14:4.2.1", unitId: "WBS14", state: "studying" }).onConflictDoUpdate({ target: topicProgress.topicId, set: { state: "studying" } }).run();
    const { cards } = await get("/api/flashcards/queue?kind=due&subjectId=business");
    expect(cards.slice(0, 3).map((c: any) => c.topicId)).toEqual(Array(3).fill("WBS14:4.2.1"));
  });
});

describe("History", () => {
  it("shows built-in cards only for the option the student chose", async () => {
    expect(await get("/api/flashcards/stats?subjectId=history")).toMatchObject({ total: 0, newToday: 0 });
    expect((await get("/api/flashcards?unitId=WHI01")).total).toBe(0);
    expect((await get("/api/flashcards/queue?kind=due&subjectId=history")).cards).toEqual([]);

    await t.req("PATCH", "/api/units/WHI01", { selectedOption: "1B" });
    const chosen = Object.entries(ALL.WHI01).filter(([code]) => code.startsWith("1B."));
    const { cards, total } = await get("/api/flashcards?unitId=WHI01&limit=500");
    expect(total).toBe(chosen.flatMap(([, list]) => list).length);
    expect(cards.every((c: any) => c.topicId.startsWith("WHI01:1B."))).toBe(true);
    expect((await get("/api/flashcards/stats?subjectId=history")).total).toBe(total);
    expect((await get("/api/flashcards/queue?kind=due&subjectId=history")).cards).toHaveLength(20);

    // A topic asked for by name shows its cards, whichever option it is in.
    expect((await get("/api/flashcards?topicId=WHI01:1C.1.1")).total).toBe(ALL.WHI01["1C.1.1"].length);
    await t.req("PATCH", "/api/units/WHI01", { selectedOption: null });
  });
});

describe("English Literature", () => {
  it("shows cards for the set texts the student chose, and essay skills before that", async () => {
    const groups = async () => new Set((await get("/api/flashcards?unitId=WET04&limit=500")).cards.map((c: any) => c.topicId.split(":")[1].split(".")[0]));
    expect(await groups()).toEqual(new Set(["S"]));
    await t.req("PATCH", "/api/units/WET04", { selectedOption: "KL,RO" });
    expect(await groups()).toEqual(new Set(["S", "KL", "RO"]));
    await t.req("PATCH", "/api/units/WET04", { selectedOption: null });
  });
});
