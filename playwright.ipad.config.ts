import { defineConfig, devices } from "@playwright/test";

// End-to-end tests for the iPad-only build (npm run build:ipad), where the app's server runs inside
// the page. The shared tests in tests/e2e run here too, except sign-in and sign-out, which this
// build does not have. Each test gets a fresh browser context, so a fresh, empty database.

const PORT = Number(process.env.E2E_IPAD_PORT ?? 4311);

export default defineConfig({
  testDir: "tests",
  testMatch: ["e2e/**/*.spec.ts", "e2e-ipad/**/*.spec.ts"],
  testIgnore: ["e2e/signout.spec.ts"],
  outputDir: "test-results/e2e-ipad",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "off",
    screenshot: "only-on-failure",
    // A control that is missing fails its test in seconds, not after the whole time limit.
    actionTimeout: 20_000,
  },
  projects: [
    {
      name: "ipad-only-landscape",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1180, height: 820 }, hasTouch: true },
    },
  ],
  webServer: {
    // Previews only read dist/ipad, so two halves of the suite can run side by side on different ports.
    command: `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort --bypass-lock`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: { VITE_LOCAL: "1", VITE_BASE: "/" },
  },
});
