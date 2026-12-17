import { scryptSync, timingSafeEqual, randomBytes } from "node:crypto";
import { eq, lt, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { authSessions, users } from "../db/schema";
import { newId, randomToken, sha256 } from "../lib/ids";

const SESSION_DAYS = 60;
const SCRYPT_N = 16384;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64, { N: SCRYPT_N, r: 8, p: 1 });
  return `scrypt$${SCRYPT_N}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, n, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = scryptSync(password, Buffer.from(saltB64, "base64"), expected.length, { N: Number(n), r: 8, p: 1 });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function userCount(db: Db): number {
  return db.select({ n: sql<number>`count(*)` }).from(users).get()!.n;
}

export function createUser(db: Db, username: string, password: string) {
  const id = newId();
  db.insert(users).values({ id, username, passwordHash: hashPassword(password) }).run();
  return { id, username };
}

export function findUser(db: Db, username: string) {
  return db.select().from(users).where(eq(users.username, username)).get();
}

/** Creates a login session and returns the raw token (only the hash is stored). */
export function createSession(db: Db, userId: string): { token: string; expiresAt: Date } {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  db.insert(authSessions).values({ id: sha256(token), userId, expiresAt }).run();
  db.delete(authSessions).where(lt(authSessions.expiresAt, new Date())).run();
  return { token, expiresAt };
}

export function validateSession(db: Db, token: string | undefined) {
  if (!token) return null;
  const row = db
    .select({ id: authSessions.id, userId: authSessions.userId, expiresAt: authSessions.expiresAt, username: users.username })
    .from(authSessions)
    .innerJoin(users, eq(users.id, authSessions.userId))
    .where(eq(authSessions.id, sha256(token)))
    .get();
  if (!row || row.expiresAt.getTime() < Date.now()) return null;
  return row;
}

export function deleteSession(db: Db, token: string | undefined) {
  if (token) db.delete(authSessions).where(eq(authSessions.id, sha256(token))).run();
}

/** Simple in-memory limiter for login attempts. */
export class LoginLimiter {
  private hits = new Map<string, { count: number; until: number }>();
  check(key: string): boolean {
    const h = this.hits.get(key);
    return !h || h.until < Date.now() || h.count < 8;
  }
  fail(key: string) {
    const h = this.hits.get(key);
    if (!h || h.until < Date.now()) this.hits.set(key, { count: 1, until: Date.now() + 10 * 60_000 });
    else h.count += 1;
  }
  reset(key: string) {
    this.hits.delete(key);
  }
}
