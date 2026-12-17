import { defineConfig, mergeConfig } from "vitest/config";
import base from "./vitest.config";

// Runs the API tests against the iPad-only version's in-page server (see tests/api/helpers.ts).
export default mergeConfig(
  base,
  defineConfig({
    test: {
      include: ["tests/api/**/*.test.ts"],
      env: { IAL_TARGET: "local" },
    },
  }),
);
