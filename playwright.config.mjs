import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  timeout: 45_000,
  retries: 0,
  use: { baseURL: "http://localhost:4330", trace: "retain-on-failure" },
  webServer: { command: "npx astro preview --port 4330", url: "http://localhost:4330/en/", reuseExistingServer: false, timeout: 60_000 },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
});
