import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { exportBytes, openLocalDb } from "../../src/local/db";
import { units, settings } from "../../src/server/db/schema";
import { ALL_UNITS } from "../../src/shared/curriculum";

describe("in-browser database", () => {
  it("creates the schema, seeds the curriculum and survives a save and reopen", async () => {
    const { db, sqlite } = await openLocalDb(null);
    const all = db.select().from(units).all();
    expect(all.length).toBe(ALL_UNITS.length);
    db.update(units).set({ status: "included" }).where(eq(units.id, "WFM02")).run();
    db.insert(settings).values({ key: "x", value: { a: 1 }, updatedAt: new Date() }).run();
    const before = sqlite.totalChanges();
    expect(before).toBeGreaterThan(0);
    const bytes = exportBytes(sqlite);
    expect(sqlite.pragma("foreign_keys", { simple: true })).toBe(1);

    const again = await openLocalDb(bytes);
    expect(again.db.select().from(units).where(eq(units.id, "WFM02")).get()?.status).toBe("included");
    expect(again.db.select().from(settings).where(eq(settings.key, "x")).get()?.value).toEqual({ a: 1 });
  });

  it("rolls back a failed transaction and enforces foreign keys", async () => {
    const { db } = await openLocalDb(null);
    expect(() =>
      db.transaction((tx) => {
        tx.update(units).set({ status: "excluded" }).where(eq(units.id, "WMA11")).run();
        throw new Error("stop");
      }),
    ).toThrow("stop");
    expect(db.select().from(units).where(eq(units.id, "WMA11")).get()?.status).not.toBe("excluded");
    expect(() => db.update(units).set({ subjectId: "nope" }).where(eq(units.id, "WMA11")).run()).toThrow(/FOREIGN KEY/);
  });
});
