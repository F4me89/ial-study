import { defineConfig, devices } from "@playwright/test";
import { BASE_URL, PORT, STORAGE_STATE } from "./tests/e2e/constants";

// End-to-end tests run against the production build (npm run build) and a throwaway database.
// iPad sizes are used because the app is designed for an iPad with Apple Pencil.

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL: BASE_URL,
    trace: "off",
    screenshot: "only-on-failure",
    // A control that is missing fails its test in seconds, not after the whole time limit.
    actionTimeout: 20_000,
  },
  projects: [
    { name: "setup", testMatch: /account\.setup\.ts/ },
    {
      name: "ipad-landscape",
      dependencies: ["setup"],
      testIgnore: /account\.setup\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1180, height: 820 },
        hasTouch: true,
        storageState: STORAGE_STATE,
      },
    },
    {
      // Portrait is the other common way to write on an iPad: check the workspace there too.
      name: "ipad-portrait",
      dependencies: ["setup"],
      testMatch: /questions\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 820, height: 1180 },
        hasTouch: true,
        storageState: STORAGE_STATE,
      },
    },
  ],
  webServer: {
    command: "node scripts/e2e-server.mjs",
    url: `${BASE_URL}/api/health`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: { E2E_PORT: String(PORT) },
  },
});
