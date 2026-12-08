import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import errors from "@fixtures/errors.json";

export const API = "https://api.test/v1/assessment/bizvision";

export interface LoggedRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string | null;
}

/** Every request that reached the network layer, in order. */
export const requestLog: LoggedRequest[] = [];

export const server = setupServer();

// Record every request BEFORE handlers run (method, URL, headers, body).
server.events.on("request:start", (event: unknown) => {
  const e = event as { data?: { request: Request }; request?: Request };
  const request = (e.data?.request ?? e.request)!;
  const entry: LoggedRequest = {
    method: request.method,
    url: request.url,
    headers: Object.fromEntries(request.headers.entries()),
    body: null,
  };
  requestLog.push(entry);
  if (request.method !== "GET") {
    void request
      .clone()
      .text()
      .then((t) => {
        entry.body = t || null;
      });
  }
});

export type ErrorName = keyof typeof errors;

export function errorResponse(name: ErrorName) {
  const e = errors[name] as { status: number; body: object; headers?: Record<string, string> };
  return HttpResponse.json(e.body, { status: e.status, headers: e.headers });
}

export { http, HttpResponse };
