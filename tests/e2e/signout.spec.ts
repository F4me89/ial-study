import type { Page } from "@playwright/test";
import { BASE_URL, PASSWORD, USERNAME } from "./constants";
import { expect, test } from "./helpers";

// This test signs in with its own session, so signing out does not affect the other tests.
test.use({ storageState: { cookies: [], origins: [] } });

const OFFLINE_ERRORS = /ERR_INTERNET_DISCONNECTED|Failed to load resource|Failed to fetch/;

async function signIn(page: Page) {
  await page.getByLabel("Username").fill(USERNAME);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("navigation", { name: "Main" }).first()).toBeVisible();
}

test("signing out returns to the sign-in page and ends the session", async ({ page, context }) => {
  await page.goto("/");
  await signIn(page);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  expect((await context.cookies()).some((c) => c.name === "ial_session")).toBe(false);
  await page.reload();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
});

test("signing out without a connection ends the session once the connection returns", async ({ page, context, playwright, errors }) => {
  errors.allow(OFFLINE_ERRORS);
  await page.goto("/");
  await signIn(page);
  const session = (await context.cookies()).find((c) => c.name === "ial_session");
  expect(session).toBeDefined();
  const server = await playwright.request.newContext({ baseURL: BASE_URL, extraHTTPHeaders: { cookie: `ial_session=${session!.value}` } });
  const serverUser = async () => (await (await server.get("/api/auth/state")).json()).user;

  await context.setOffline(true);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("ial.pendingSignOut"))).toBe("1");
  // The server has not heard about the sign-out yet, so the session is still open there.
  expect(await serverUser()).toEqual({ username: USERNAME });

  await context.setOffline(false);
  await page.reload();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("ial.pendingSignOut"))).toBeNull();
  expect(await serverUser()).toBeNull();
  await server.dispose();

  // Signing in again starts a new session, which the old sign-out does not end.
  await signIn(page);
  await page.reload();
  await expect(page.getByRole("navigation", { name: "Main" }).first()).toBeVisible();
});
