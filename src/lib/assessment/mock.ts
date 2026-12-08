// Fixture-backed stand-in for the assessment API, used in local dev, Vercel
// previews and tests (never in production: see mode.ts). It speaks the same
// HTTP shapes as the real API through a fetch-compatible function, so the real
// client code path (api.ts) runs unchanged.
//
// Scenarios are picked by the website address typed into the form, so a
// reviewer can walk every path on a preview:
//
//   forbidden.test        create → 403 forbidden (what production answers before launch)
//   ratelimited.test      create → 429 rate_limited (Retry-After 1800)
//   dailycap.test         create → 429 daily_cap
//   unavailable.test      create → 503 unavailable
//   invalidurl.test       create → 422 invalid_url
//   insufficient.test     … → insufficient
//   unreachable.test      … → failed / unreachable
//   blocked.test          … → failed / blocked
//   robots.test           … → failed / robots_disallowed
//   internal.test         … → failed / internal
//   expired.test          status → 404 after a few seconds
//   slow.test             never finishes (exercises the 3 and 5 minute limits)
//   anything else         pending → crawling → analysing → writing → ready (locked), ~12 s
//
// Unlock: an email containing "ratelimited" → 429. Report page tokens:
// "expired" → 404, "locked" → ready-locked, anything unknown → ready-unlocked.
// Unsubscribe token "expired" → 404, else 204.
//
// State lives in sessionStorage so reloads behave like the real API.

import created from "@fixtures/created.json";
import errors from "@fixtures/errors.json";
import failedBlocked from "@fixtures/failed-blocked.json";
import failedInternal from "@fixtures/failed-internal.json";
import failedRobots from "@fixtures/failed-robots_disallowed.json";
import failedUnreachable from "@fixtures/failed-unreachable.json";
import insufficient from "@fixtures/insufficient.json";
import readyLocked from "@fixtures/ready-locked.json";
import readyUnlocked from "@fixtures/ready-unlocked.json";
import readyUnlockedEn from "@fixtures/ready-unlocked-en.json";
import statusPending from "@fixtures/status-pending.json";
import statusCrawling from "@fixtures/status-crawling.json";
import statusAnalysing from "@fixtures/status-analysing.json";
import statusWriting from "@fixtures/status-writing.json";
import type { AssessmentView, ReportLanguage } from "./types";

type Scenario =
  | "ok"
  | "insufficient"
  | "unreachable"
  | "blocked"
  | "robots"
  | "internal"
  | "expired"
  | "slow";

interface MockRecord {
  id: string;
  token: string;
  scenario: Scenario;
  language: ReportLanguage;
  createdAt: number;
  unlocked: boolean;
}

const STATE_KEY = "bv:assessment:mock";
const LATENCY_MS = 350;

type ErrorName = keyof typeof errors;

function loadState(): MockRecord[] {
  try {
    return JSON.parse(window.sessionStorage.getItem(STATE_KEY) ?? "[]") as MockRecord[];
  } catch {
    return [];
  }
}

function saveState(records: MockRecord[]): void {
  try {
    window.sessionStorage.setItem(STATE_KEY, JSON.stringify(records));
  } catch {
    // ignore
  }
}

function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

function apiError(name: ErrorName): Response {
  const e = errors[name] as { status: number; body: unknown; headers?: Record<string, string> };
  return json(e.status, e.body, e.headers ?? {});
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

function view(fixture: unknown, rec: Pick<MockRecord, "id">): AssessmentView {
  const v = clone(fixture) as AssessmentView;
  v.assessment_id = rec.id;
  return v;
}

function scenarioFor(url: string): Scenario | ErrorName {
  const u = url.toLowerCase();
  const table: [string, Scenario | ErrorName][] = [
    ["forbidden", "forbidden"],
    ["ratelimited", "rate_limited"],
    ["dailycap", "daily_cap"],
    ["unavailable", "unavailable"],
    ["invalidurl", "invalid_url"],
    ["insufficient", "insufficient"],
    ["unreachable", "unreachable"],
    ["blocked", "blocked"],
    ["robots", "robots"],
    ["internal", "internal"],
    ["expired", "expired"],
    ["slow", "slow"],
  ];
  return table.find(([k]) => u.includes(k))?.[1] ?? "ok";
}

function currentView(rec: MockRecord): AssessmentView | "expired" {
  const s = (Date.now() - rec.createdAt) / 1000;
  if (rec.scenario === "expired" && s > 4) return "expired";
  if (rec.scenario === "slow" || s < 11) {
    const stage = rec.scenario === "slow" ? statusWriting
      : s < 2 ? statusPending
      : s < 5 ? statusCrawling
      : s < 8 ? statusAnalysing
      : statusWriting;
    return { ...view(stage, rec), language: rec.language };
  }
  switch (rec.scenario) {
    case "insufficient":
      return view(insufficient, rec);
    case "unreachable":
      return view(failedUnreachable, rec);
    case "blocked":
      return view(failedBlocked, rec);
    case "robots":
      return view(failedRobots, rec);
    case "internal":
      return view(failedInternal, rec);
    default:
      if (rec.unlocked) return view(rec.language === "en" ? readyUnlockedEn : readyUnlocked, rec);
      return view(readyLocked, rec);
  }
}

function newId(): string {
  return crypto.randomUUID();
}

function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function pageLanguage(): ReportLanguage {
  return document.documentElement.lang === "en" ? "en" : "fi";
}

async function handle(url: URL, init: RequestInit): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers = new Headers(init.headers);
  const token = headers.get("X-Assessment-Token") ?? "";
  const path = url.pathname.replace(/^\/v1\/assessment\/bizvision/, "");
  const records = loadState();
  const body = typeof init.body === "string" ? (JSON.parse(init.body) as Record<string, unknown>) : {};

  // POST /  — create
  if (method === "POST" && path === "") {
    const scenario = scenarioFor(String(body.url ?? ""));
    if (scenario in errors) return apiError(scenario as ErrorName);
    const rec: MockRecord = {
      id: newId(),
      token: newToken(),
      scenario: scenario as Scenario,
      language: body.language === "en" ? "en" : "fi",
      createdAt: Date.now(),
      unlocked: false,
    };
    saveState([...records, rec]);
    return json(202, { ...clone(created), assessment_id: rec.id, token: rec.token });
  }

  // POST /unsubscribe
  if (method === "POST" && path === "/unsubscribe") {
    if (!token || token === "expired") return apiError("not_found");
    return new Response(null, { status: 204 });
  }

  // GET /report
  if (method === "GET" && path === "/report") {
    if (!token || token === "expired") return apiError("not_found");
    const rec = records.find((r) => r.token === token);
    if (rec) {
      const v = currentView(rec);
      return v === "expired" ? apiError("not_found") : json(200, v);
    }
    // Unknown token: behave like an emailed link (unlocked), or locked on request.
    const fake: MockRecord = {
      id: newId(),
      token,
      scenario: "ok",
      language: pageLanguage(),
      createdAt: 0,
      unlocked: token !== "locked",
    };
    saveState([...records, fake]);
    return json(200, currentView(fake));
  }

  const unlockMatch = path.match(/^\/([0-9a-f-]{36})\/unlock$/i);
  const statusMatch = path.match(/^\/([0-9a-f-]{36})$/i);
  const id = (unlockMatch ?? statusMatch)?.[1];
  const rec = records.find((r) => r.id === id && r.token === token);

  // POST /{id}/unlock
  if (method === "POST" && unlockMatch) {
    if (!rec) return apiError("not_found");
    if (String(body.email ?? "").includes("ratelimited")) return apiError("rate_limited");
    if (body.contact_consent !== true) {
      return json(422, { error: { code: "invalid_request", fields: ["contact_consent"] } });
    }
    const v = currentView(rec);
    if (v === "expired") return apiError("not_found");
    if (v.status !== "ready") return apiError("not_ready");
    rec.unlocked = true;
    saveState(records);
    return json(200, currentView(rec));
  }

  // GET /{id}
  if (method === "GET" && statusMatch) {
    if (!rec) return apiError("not_found");
    const v = currentView(rec);
    return v === "expired" ? apiError("not_found") : json(200, v);
  }

  return apiError("not_found");
}

/** fetch-compatible entry point used by api.ts in mock mode. */
export async function mockFetch(input: string, init: RequestInit): Promise<Response> {
  const signal = init.signal;
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, LATENCY_MS);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(signal.reason ?? new DOMException("Aborted", "AbortError"));
    });
  });
  return handle(new URL(input), init);
}
