// tests/kit-config.test.ts alone, with no webServer and no browser: it checks
// the SvelteKit config itself, and under the shared config a broken one dies
// waiting 120 s for a dev server that cannot start, naming no cause (#97).
// Its `.test.ts` name keeps it out of the shared config, which matches `.spec.ts`.
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  testMatch: "kit-config.test.ts",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "github" : "list",
});
