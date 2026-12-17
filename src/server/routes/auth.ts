import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppContext } from "../app";
import { body, HttpError } from "../lib/http";
import { createSession, createUser, deleteSession, findUser, LoginLimiter, userCount, validateSession, verifyPassword } from "../services/auth";

export const SESSION_COOKIE = "ial_session";

const credentials = z.object({
  username: z.string().trim().min(2).max(60),
  password: z.string().min(8, "Use at least 8 characters.").max(200),
});

export function registerAuthRoutes(app: FastifyInstance, { db, config }: AppContext) {
  const limiter = new LoginLimiter();
  const cookieOpts = (expires: Date) => ({ path: "/", httpOnly: true, sameSite: "lax" as const, secure: config.secureCookies, expires });

  app.get("/api/health", async () => ({ ok: true }));

  app.get("/api/auth/state", async (req) => {
    const session = validateSession(db, req.cookies[SESSION_COOKIE]);
    return { needsSetup: userCount(db) === 0, user: session ? { username: session.username } : null };
  });

  // First run: create the single account. Refused once an account exists.
  app.post("/api/auth/setup", async (req, reply) => {
    if (userCount(db) > 0) throw new HttpError(409, "An account already exists. Sign in instead.", "exists");
    const { username, password } = body(req, credentials);
    const user = createUser(db, username, password);
    const { token, expiresAt } = createSession(db, user.id);
    reply.setCookie(SESSION_COOKIE, token, cookieOpts(expiresAt));
    return { user: { username: user.username } };
  });

  app.post("/api/auth/login", async (req, reply) => {
    const { username, password } = body(req, credentials.extend({ password: z.string().min(1).max(200) }));
    const key = `${req.ip}:${username.toLowerCase()}`;
    if (!limiter.check(key)) throw new HttpError(429, "Too many attempts. Wait ten minutes and try again.", "rate_limited");
    const user = findUser(db, username);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      limiter.fail(key);
      throw new HttpError(401, "Wrong username or password.", "bad_credentials");
    }
    limiter.reset(key);
    const { token, expiresAt } = createSession(db, user.id);
    reply.setCookie(SESSION_COOKIE, token, cookieOpts(expiresAt));
    return { user: { username: user.username } };
  });

  app.post("/api/auth/logout", async (req, reply) => {
    deleteSession(db, req.cookies[SESSION_COOKIE]);
    reply.clearCookie(SESSION_COOKIE, { path: "/" });
    return { ok: true };
  });
}
