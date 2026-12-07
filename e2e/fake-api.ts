import type { Page, Request, Route } from "@playwright/test";
import created from "../docs/a6-contract/fixtures/created.json";

export const API_ORIGIN = "http://api.test";
export const TOKEN = "e2e-token-Zm9yLXRlc3RzLW9ubHk";

type Reply = { status: number; body?: unknown; headers?: Record<string, string> };
type Handler = (req: Request) => Reply;

export interface FakeApi {
  /** Every request the page made to anything (URL + method + headers). */
  all: { url: string; method: string; headers: Record<string, string> }[];
  /** Requests that reached the fake API (excluding CORS preflights). */
  api: { url: string; method: string; headers: Record<string, string>; body: string | null }[];
  on(method: string, path: string | RegExp, handler: Handler | Reply): void;
}

/**
 * Serves the assessment API at http://api.test from fixtures, answers CORS
 * preflights like the real API, blocks third-party scripts (the chat widget)
 * and records every request the page makes.
 */
export async function fakeApi(page: Page): Promise<FakeApi> {
  const routes: { method: string; path: string | RegExp; handler: Handler }[] = [];
  const api: FakeApi = {
    all: [],
    api: [],
    on(method, path, handler) {
      routes.unshift({ method, path, handler: typeof handler === "function" ? handler : () => handler });
    },
  };

  page.on("request", (req) => {
    api.all.push({ url: req.url(), method: req.method(), headers: req.headers() });
  });

  const cors = (origin: string) => ({
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Assessment-Token, Accept",
    "Access-Control-Expose-Headers": "Retry-After",
    "Cache-Control": "no-store",
  });

  await page.route(`${API_ORIGIN}/**`, async (route: Route, req: Request) => {
    const origin = req.headers()["origin"] ?? "*";
    if (req.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: cors(origin) });
      return;
    }
    api.api.push({ url: req.url(), method: req.method(), headers: req.headers(), body: req.postData() });
    const path = new URL(req.url()).pathname.replace("/v1/assessment/bizvision", "");
    const match = routes.find(
      (r) => r.method === req.method() && (typeof r.path === "string" ? r.path === path : r.path.test(path)),
    );
    const reply: Reply = match ? match.handler(req) : { status: 404, body: { error: { code: "not_found" } } };
    await route.fulfill({
      status: reply.status,
      headers: { ...cors(origin), "Content-Type": "application/json; charset=utf-8", ...reply.headers },
      body: reply.body === undefined ? "" : JSON.stringify(reply.body),
    });
  });

  // The chat widget's script: present in the page, but not fetched in tests.
  await page.route("https://agents.bizvision.fi/**", (route) => route.abort());

  api.on("POST", "", { status: 202, body: created });
  return api;
}
