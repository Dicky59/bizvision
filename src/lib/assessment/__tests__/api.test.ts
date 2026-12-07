import { describe, expect, it } from "vitest";
import created from "@fixtures/created.json";
import errors from "@fixtures/errors.json";
import readyLocked from "@fixtures/ready-locked.json";
import readyUnlocked from "@fixtures/ready-unlocked.json";
import { API, errorResponse, http, HttpResponse, requestLog, server, type ErrorName } from "../../../../test/msw";
import {
  AssessmentApiError,
  createAssessment,
  getReportByToken,
  getStatus,
  unlockAssessment,
  unsubscribe,
} from "../api";
import type { CreateBody } from "../types";

const ID = created.assessment_id;
const TOKEN = created.token;

const body: CreateBody = {
  url: "esimerkki.fi",
  industry: "retail",
  company_size: "5-19",
  pain_point: null,
  visitor_has: [],
  language: "fi",
  fax: "",
};

function expectNoTokenInUrls(token = TOKEN) {
  for (const r of requestLog) expect(r.url).not.toContain(token);
}

describe("assessment api client", () => {
  it("create: POSTs exactly the body as JSON, no token header", async () => {
    let received: unknown;
    server.use(
      http.post(API, async ({ request }) => {
        received = await request.json();
        return HttpResponse.json(created, { status: 202 });
      }),
    );
    await expect(createAssessment(body)).resolves.toEqual(created);
    expect(received).toEqual(body);
    expect(requestLog).toHaveLength(1);
    expect(requestLog[0].headers["x-assessment-token"]).toBeUndefined();
    expect(requestLog[0].headers["content-type"]).toMatch(/^application\/json/);
  });

  it("status: token only in X-Assessment-Token, id in the path", async () => {
    server.use(http.get(`${API}/:id`, () => HttpResponse.json(readyLocked)));
    await expect(getStatus(ID, TOKEN)).resolves.toEqual(readyLocked);
    expect(requestLog[0].url).toBe(`${API}/${ID}`);
    expect(requestLog[0].headers["x-assessment-token"]).toBe(TOKEN);
    expectNoTokenInUrls();
  });

  it("report by token: no id, no token in the URL", async () => {
    server.use(http.get(`${API}/report`, () => HttpResponse.json(readyUnlocked)));
    await getReportByToken(TOKEN);
    expect(requestLog[0].url).toBe(`${API}/report`);
    expect(requestLog[0].headers["x-assessment-token"]).toBe(TOKEN);
    expectNoTokenInUrls();
  });

  it("unlock: body and header, token not in URL", async () => {
    let received: unknown;
    server.use(
      http.post(`${API}/:id/unlock`, async ({ request }) => {
        received = await request.json();
        return HttpResponse.json(readyUnlocked);
      }),
    );
    const unlockBody = { name: "Maija", email: "m@esimerkki.fi", contact_consent: true, reminder_consent: false, fax: "" };
    await unlockAssessment(ID, TOKEN, unlockBody);
    expect(received).toEqual(unlockBody);
    expect(requestLog[0].url).toBe(`${API}/${ID}/unlock`);
    expectNoTokenInUrls();
  });

  it("unsubscribe: 204 with no body resolves", async () => {
    server.use(http.post(`${API}/unsubscribe`, () => new HttpResponse(null, { status: 204 })));
    await expect(unsubscribe(TOKEN)).resolves.toBeUndefined();
    expect(requestLog[0].headers["x-assessment-token"]).toBe(TOKEN);
    expectNoTokenInUrls();
  });

  it("refuses to put anything but a UUID into a path (no request made)", async () => {
    await expect(getStatus(TOKEN, TOKEN)).rejects.toMatchObject({ code: "not_found" });
    await expect(unlockAssessment("../report", TOKEN, {} as never)).rejects.toMatchObject({ code: "not_found" });
    expect(requestLog).toHaveLength(0);
  });

  it.each(Object.keys(errors) as ErrorName[])("maps the %s fixture to an AssessmentApiError", async (name) => {
    server.use(http.post(API, () => errorResponse(name)));
    const err = await createAssessment(body).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AssessmentApiError);
    const fixture = errors[name] as { status: number; body: { error: { fields?: string[] } }; headers?: Record<string, string> };
    expect(err).toMatchObject({
      status: fixture.status,
      code: name,
      fields: fixture.body.error.fields ?? [],
      retryAfter: fixture.headers?.["Retry-After"] ? Number(fixture.headers["Retry-After"]) : null,
    });
  });

  it("unknown code, non-JSON body and odd statuses → unavailable", async () => {
    server.use(http.post(API, () => HttpResponse.json({ error: { code: "teapot" } }, { status: 418 })));
    await expect(createAssessment(body)).rejects.toMatchObject({ status: 418, code: "unavailable" });

    server.use(http.post(API, () => new HttpResponse("<html>bad gateway</html>", { status: 502 })));
    await expect(createAssessment(body)).rejects.toMatchObject({ status: 502, code: "unavailable", transient: true });

    server.use(http.post(API, () => new HttpResponse("not json", { status: 200 })));
    await expect(createAssessment(body)).rejects.toMatchObject({ status: 0, code: "unavailable" });
  });

  it("network error → status 0, unavailable, transient", async () => {
    server.use(http.post(API, () => HttpResponse.error()));
    await expect(createAssessment(body)).rejects.toMatchObject({ status: 0, code: "unavailable", transient: true });
  });
});
