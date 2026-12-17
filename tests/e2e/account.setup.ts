import { expect, test as setup } from "@playwright/test";
import { PASSWORD, STORAGE_STATE, USERNAME } from "./constants";

// The server starts with an empty database, so the first request creates the only account.
setup("create the student account", async ({ request }) => {
  const res = await request.post("/api/auth/setup", { data: { username: USERNAME, password: PASSWORD }, headers: { "x-ial-client": "1" } });
  expect(res.status()).toBe(200);
  const again = await request.post("/api/auth/setup", { data: { username: "someone-else", password: PASSWORD }, headers: { "x-ial-client": "1" } });
  expect(again.status()).toBeGreaterThanOrEqual(400);
  await request.storageState({ path: STORAGE_STATE });
});
