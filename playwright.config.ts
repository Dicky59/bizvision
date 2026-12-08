import { defineConfig, devices } from "@playwright/test";

// Browser-level checks for the A6 assessment pages: real F5, the address bar,
// every network request, response headers. The site is built in REAL mode
// against a fake origin (http://api.test) that the tests serve from the
// contract fixtures with page.route, so the production code path runs.
const PORT = 3200;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx next build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/kartoitus`,
    timeout: 600_000,
    reuseExistingServer: false,
    env: {
      NEXT_PUBLIC_ASSESSMENT_API: "http://api.test",
      NEXT_PUBLIC_ASSESSMENT_MOCK: "",
      VERCEL_ENV: "",
    },
  },
});
