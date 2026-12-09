import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: {
    baseURL: "http://localhost:3000",
    ...devices["Desktop Chrome"],
    // Use the installed system browser because Playwright's bundled Chromium
    // is not available on the project's macOS 12 runner.
    channel: "chrome",
  },
  webServer: { command: "npm run dev", url: "http://localhost:3000", reuseExistingServer: true },
});
