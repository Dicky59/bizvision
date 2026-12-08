import { afterEach, describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import readyUnlocked from "@fixtures/ready-unlocked.json";
import readyLocked from "@fixtures/ready-locked.json";
import writing from "@fixtures/status-writing.json";
import { API, errorResponse, http, HttpResponse, requestLog, server } from "../../../../test/msw";
import { renderIntl } from "../../../../test/render";
import ReportPage from "../ReportPage";
import { readStored, REPORT_KEY } from "@/lib/assessment/storage";

const TOKEN = "emailed-token-Zm9yLXRlc3Rz";
const ID = readyUnlocked.assessment_id;

function serveReport(view: object | "404" | "403") {
  server.use(
    http.get(`${API}/report`, () =>
      view === "404" ? errorResponse("not_found") : view === "403" ? errorResponse("forbidden") : HttpResponse.json(view),
    ),
  );
}

function open(path: string) {
  window.history.replaceState(null, "", path);
}

describe("Report page (§4.2)", () => {
  afterEach(() => {
    for (const r of requestLog) expect(r.url).not.toContain(TOKEN);
    expect(document.body.innerHTML).not.toContain(TOKEN);
    expect(window.localStorage.length).toBe(0);
    expect(document.cookie).toBe("");
  });

  it("stores the token, removes the fragment, fetches the report with the header, stores the id", async () => {
    serveReport(readyUnlocked);
    open(`/kartoitus/raportti#${TOKEN}`);
    renderIntl(<ReportPage />);

    expect(await screen.findByRole("heading", { name: readyUnlocked.report.title })).toBeInTheDocument();
    expect(window.location.hash).toBe("");
    expect(window.location.pathname).toBe("/kartoitus/raportti");
    expect(requestLog).toHaveLength(1);
    expect(requestLog[0]).toMatchObject({ method: "GET", url: `${API}/report` });
    expect(requestLog[0].headers["x-assessment-token"]).toBe(TOKEN);
    expect(readStored(REPORT_KEY)).toEqual({ assessment_id: ID, token: TOKEN });
  });

  it("F5 after opening an emailed link shows the report again (reads storage), not 'expired'", async () => {
    serveReport(readyUnlocked);
    open(`/kartoitus/raportti#${TOKEN}`);
    const first = renderIntl(<ReportPage />);
    await screen.findByRole("heading", { name: readyUnlocked.report.title });
    first.unmount();

    // Reload: same tab (sessionStorage kept), the fragment is gone from the URL.
    expect(window.location.hash).toBe("");
    renderIntl(<ReportPage />);
    expect(await screen.findByRole("heading", { name: readyUnlocked.report.title })).toBeInTheDocument();
    expect(screen.queryByText(/vanhentunut/)).toBeNull();
    expect(requestLog).toHaveLength(2);
    expect(requestLog[1].headers["x-assessment-token"]).toBe(TOKEN);
  });

  it("no fragment and no storage: the 'link incomplete' text, and nothing is sent", async () => {
    open("/kartoitus/raportti");
    renderIntl(<ReportPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Linkistä puuttuu tunniste. Avaa linkki uudelleen sähköpostistasi.",
    );
    expect(requestLog).toHaveLength(0);
  });

  it("English page", async () => {
    open("/en/assessment/report");
    renderIntl(<ReportPage />, "en");
    expect(await screen.findByRole("alert")).toHaveTextContent("This link is incomplete. Open it again from your email.");
  });

  it("404: the expired text with a link to the flow, stored token removed", async () => {
    serveReport("404");
    open(`/kartoitus/raportti#${TOKEN}`);
    renderIntl(<ReportPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Linkki on vanhentunut tai virheellinen. Raportit ovat avattavissa 90 päivää.",
    );
    expect(screen.getByRole("link", { name: "Tee uusi kartoitus" })).toHaveAttribute("href", "/kartoitus");
    expect(readStored(REPORT_KEY)).toBeNull();
  });

  it("403 shows 'temporarily unavailable'", async () => {
    serveReport("403");
    open(`/kartoitus/raportti#${TOKEN}`);
    renderIntl(<ReportPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Palvelu on tilapäisesti poissa käytöstä. Kokeile hetken päästä uudelleen.",
    );
  });

  it("a locked report (view token) shows the preview and unlocks with the id from the response", async () => {
    serveReport(readyLocked);
    let unlockUrl = "";
    server.use(
      http.post(`${API}/:id/unlock`, ({ request }) => {
        unlockUrl = request.url;
        return HttpResponse.json(readyUnlocked);
      }),
    );
    open(`/kartoitus/raportti#${TOKEN}`);
    const user = userEvent.setup();
    renderIntl(<ReportPage />);
    expect(await screen.findByRole("heading", { name: readyLocked.preview.title })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Nimi"), "Maija");
    await user.type(screen.getByLabelText("Sähköposti"), "maija@esimerkki.fi");
    await user.click(screen.getByRole("checkbox", { name: /Lähetä raportti/ }));
    await user.click(screen.getByRole("button", { name: "Avaa koko raportti" }));
    expect(await screen.findByRole("heading", { name: readyUnlocked.report.title })).toBeInTheDocument();
    expect(unlockUrl).toBe(`${API}/${readyLocked.assessment_id}/unlock`);
  });

  it("in progress: polls the status endpoint with the stored id", { timeout: 10_000 }, async () => {
    serveReport(writing);
    let polls = 0;
    server.use(http.get(`${API}/:id`, () => HttpResponse.json(polls++ === 0 ? writing : readyUnlocked)));
    open(`/kartoitus/raportti#${TOKEN}`);
    renderIntl(<ReportPage />);
    expect(await screen.findByRole("heading", { name: "Kartoitus on käynnissä" })).toBeInTheDocument();
    await waitFor(() => expect(requestLog.some((r) => r.url === `${API}/${writing.assessment_id}`)).toBe(true));
    expect(
      await screen.findByRole("heading", { name: readyUnlocked.report.title }, { timeout: 5_000 }),
    ).toBeInTheDocument();
    const statusCalls = requestLog.filter((r) => r.url === `${API}/${writing.assessment_id}`);
    for (const r of statusCalls) expect(r.headers["x-assessment-token"]).toBe(TOKEN);
  });
});
