import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, beforeEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { server, requestLog } from "./msw";

// Tests exercise the REAL transport (api.ts → fetch) against MSW, unless a
// test switches ASSESSMENT_MODE to "mock" itself.
process.env.ASSESSMENT_MODE = "real";
process.env.ASSESSMENT_API_BASE = "https://api.test";

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
beforeEach(() => {
  process.env.ASSESSMENT_MODE = "real";
  requestLog.length = 0;
});
afterEach(() => {
  cleanup();
  server.resetHandlers();
  window.sessionStorage.clear();
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
});
afterAll(() => server.close());
