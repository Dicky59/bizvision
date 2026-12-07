import "client-only";
import {
  API_ERROR_CODES,
  type ApiErrorCode,
  type AssessmentView,
  type Created,
  type CreateBody,
  type UnlockBody,
} from "./types";

// Browser-only client for the assessment API (contract §1–§2).
//
// - Only ever imported from client components ("client-only" breaks the build
//   on a server import): the API checks Origin and rate-limits per IP.
// - The token travels ONLY in the X-Assessment-Token header. URL paths are built
//   from constant segments and a UUID-validated assessment id, nothing else.
// - No caching, no credentials, no logging.

const TENANT_PATH = "/v1/assessment/bizvision";
const REQUEST_TIMEOUT_MS = 20_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Origin used for requests in mock mode; the mock fetch never touches the network. */
export const MOCK_BASE = "https://mock.assessment.invalid";

export class AssessmentApiError extends Error {
  /** HTTP status; 0 for a network error, timeout or unreadable response. */
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly fields: string[];
  /** Retry-After in seconds (429 only). */
  readonly retryAfter: number | null;

  constructor(status: number, code: ApiErrorCode, fields: string[] = [], retryAfter: number | null = null) {
    // Deliberately generic message: nothing request-specific ends up in error reports.
    super(`assessment api: ${code}`);
    this.name = "AssessmentApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.retryAfter = retryAfter;
  }

  /** Worth retrying on the next poll tick: network trouble or a 5xx. */
  get transient(): boolean {
    return this.status === 0 || this.status >= 500;
  }
}

type FetchLike = (input: string, init: RequestInit) => Promise<Response>;

interface Transport {
  base: string;
  fetch: FetchLike;
}

async function transport(): Promise<Transport> {
  // Both values are inlined at build time by next.config.ts (`env`).
  if (process.env.ASSESSMENT_MODE === "real") {
    return { base: process.env.ASSESSMENT_API_BASE ?? "", fetch: (i, init) => fetch(i, init) };
  }
  const { mockFetch } = await import("./mock");
  return { base: MOCK_BASE, fetch: mockFetch };
}

function isKnownCode(code: unknown): code is ApiErrorCode {
  return typeof code === "string" && (API_ERROR_CODES as readonly string[]).includes(code);
}

function parseRetryAfter(value: string | null): number | null {
  if (!value) return null;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

interface RequestOptions {
  token?: string;
  body?: unknown;
  signal?: AbortSignal;
}

async function request<T>(method: "GET" | "POST", path: string, opts: RequestOptions = {}): Promise<T | null> {
  const { base, fetch: doFetch } = await transport();

  const headers: Record<string, string> = { Accept: "application/json" };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json; charset=utf-8";
  if (opts.token) headers["X-Assessment-Token"] = opts.token;

  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const signal = opts.signal ? AbortSignal.any([opts.signal, timeout]) : timeout;

  let res: Response;
  try {
    res = await doFetch(`${base}${path}`, {
      method,
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal,
    });
  } catch (err) {
    // A caller-initiated abort propagates as-is so callers can ignore it.
    if (opts.signal?.aborted) throw err;
    throw new AssessmentApiError(0, "unavailable");
  }

  if (res.status === 204) return null;

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    data = undefined;
  }

  if (res.ok) {
    if (data === undefined || data === null || typeof data !== "object") {
      throw new AssessmentApiError(0, "unavailable");
    }
    return data as T;
  }

  const err = (data as { error?: { code?: unknown; fields?: unknown } } | undefined)?.error;
  const code = isKnownCode(err?.code) ? err.code : "unavailable";
  const fields = Array.isArray(err?.fields) ? err.fields.filter((f): f is string => typeof f === "string") : [];
  throw new AssessmentApiError(res.status, code, fields, parseRetryAfter(res.headers.get("Retry-After")));
}

function idPath(id: string): string {
  // Guarantees nothing but a UUID can ever end up in a URL path.
  if (!UUID_RE.test(id)) throw new AssessmentApiError(404, "not_found");
  return `${TENANT_PATH}/${id.toLowerCase()}`;
}

export async function createAssessment(body: CreateBody): Promise<Created> {
  return (await request<Created>("POST", TENANT_PATH, { body }))!;
}

export async function getStatus(id: string, token: string, signal?: AbortSignal): Promise<AssessmentView> {
  return (await request<AssessmentView>("GET", idPath(id), { token, signal }))!;
}

export async function getReportByToken(token: string, signal?: AbortSignal): Promise<AssessmentView> {
  return (await request<AssessmentView>("GET", `${TENANT_PATH}/report`, { token, signal }))!;
}

export async function unlockAssessment(id: string, token: string, body: UnlockBody): Promise<AssessmentView> {
  return (await request<AssessmentView>("POST", `${idPath(id)}/unlock`, { token, body }))!;
}

export async function unsubscribe(token: string): Promise<void> {
  await request<null>("POST", `${TENANT_PATH}/unsubscribe`, { token });
}
