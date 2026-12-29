import { defineConfig } from "@playwright/test";

// Tests the built site in dist/, so run `npm run build` first
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  retries: 1,
  use: { baseURL: "http://localhost:4329" },
  webServer: {
    command: "npm run preview -- --port 4329",
    url: "http://localhost:4329",
  },
});
