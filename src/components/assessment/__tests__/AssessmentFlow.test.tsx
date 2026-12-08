import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import created from "@fixtures/created.json";
import pending from "@fixtures/status-pending.json";
import crawling from "@fixtures/status-crawling.json";
import analysing from "@fixtures/status-analysing.json";
import writing from "@fixtures/status-writing.json";
import readyLocked from "@fixtures/ready-locked.json";
import readyUnlocked from "@fixtures/ready-unlocked.json";
import insufficient from "@fixtures/insufficient.json";
import failedUnreachable from "@fixtures/failed-unreachable.json";
import failedBlocked from "@fixtures/failed-blocked.json";
import failedRobots from "@fixtures/failed-robots_disallowed.json";
import failedInternal from "@fixtures/failed-internal.json";
import { API, errorResponse, http, HttpResponse, requestLog, server } from "../../../../test/msw";
import { renderIntl } from "../../../../test/render";
import AssessmentFlow from "../AssessmentFlow";
import { FLOW_KEY, readStored, writeStored } from "@/lib/assessment/storage";

const ID = created.assessment_id;
const TOKEN = created.token;

/** Serve status answers in order; the last one repeats. */
function statusSequence(...views: object[]) {
  const queue = [...views];
  server.use(
    http.get(`${API}/:id`, () => HttpResponse.json(queue.length > 1 ? queue.shift() : queue[0])),
  );
}

async function advance(ms: number) {
  await act(async () => {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, ms);
    });
  });
}

function resumeFromStorage() {
  writeStored(FLOW_KEY, { assessment_id: ID, token: TOKEN });
}

describe("AssessmentFlow (§4.1)", () => {
  afterEach(() => {
    expect(window.localStorage.length).toBe(0);
    expect(document.cookie).toBe("");
    for (const r of requestLog) expect(r.url).not.toContain(TOKEN);
  });

  it("starts with the form when nothing is stored", async () => {
    renderIntl(<AssessmentFlow />);
    expect(await screen.findByLabelText("Verkkosivusi osoite")).toBeInTheDocument();
    expect(requestLog).toHaveLength(0);
  });

  describe("progress", () => {
    beforeEach(() => {
      resumeFromStorage();
    });

    it("shows each step, the 1–2 min copy, and announces steps in a polite live region", async () => {
      statusSequence(pending, crawling, analysing, writing, readyLocked);
      renderIntl(<AssessmentFlow />);
      const live = () => document.querySelector('[aria-live="polite"][aria-atomic="true"]')!;

      expect(await screen.findByRole("heading", { name: "Kartoitus on käynnissä" })).toBeInTheDocument();
      expect(screen.getByText("Tämä kestää noin 1–2 minuuttia. Pidä tämä välilehti auki, kunnes raportti on valmis.")).toBeInTheDocument();
      expect(live()).toHaveTextContent("Luetaan verkkosivujasi");
      expect(screen.getByText("Luetaan verkkosivujasi", { selector: "li" })).toHaveAttribute("aria-current", "step");

      await advance(3_100); // crawling: same step, same announcement
      expect(live()).toHaveTextContent("Luetaan verkkosivujasi");
      await advance(3_100);
      await waitFor(() => expect(live()).toHaveTextContent("Etsitään automaatiomahdollisuuksia"));
      await advance(3_100);
      await waitFor(() => expect(live()).toHaveTextContent("Kirjoitetaan raporttia"));
      // Never promises email or access after closing the tab.
      expect(document.body.textContent).not.toMatch(/sähköpost/i);
    }, 30_000);
  });

  it("resume: reload during progress continues polling from storage", async () => {
    resumeFromStorage();
    statusSequence(analysing);
    renderIntl(<AssessmentFlow />);
    expect(await screen.findByText("Etsitään automaatiomahdollisuuksia", { selector: "li" })).toBeInTheDocument();
    expect(requestLog[0]).toMatchObject({ method: "GET", url: `${API}/${ID}` });
    expect(requestLog[0].headers["x-assessment-token"]).toBe(TOKEN);
  });

  it("resume: reload after unlock shows the report (and no 'we'll send' line)", async () => {
    resumeFromStorage();
    statusSequence(readyUnlocked);
    renderIntl(<AssessmentFlow />);
    expect(await screen.findByRole("heading", { name: readyUnlocked.report.title })).toBeInTheDocument();
    expect(screen.queryByText(/Lähetämme linkin/)).not.toBeInTheDocument();
  });

  describe("'start a new assessment' after a ready result", () => {
    it.each([
      ["unlocked report", readyUnlocked, readyUnlocked.report.title],
      ["locked preview", readyLocked, readyLocked.preview.title],
    ])("%s: the button comes last, clears storage and shows the empty form", async (_, view, title) => {
      resumeFromStorage();
      statusSequence(view);
      const user = userEvent.setup();
      renderIntl(<AssessmentFlow />);
      await screen.findByRole("heading", { name: title });

      const restart = screen.getByRole("button", { name: "Tee uusi kartoitus" });
      // Below everything else in the result (report next step / unlock form).
      const buttons = screen.getAllByRole("button");
      expect(buttons[buttons.length - 1]).toBe(restart);

      await user.click(restart);
      expect(readStored(FLOW_KEY)).toBeNull();
      expect(screen.getByLabelText("Verkkosivusi osoite")).toHaveValue("");
      expect(screen.queryByRole("heading", { name: title })).not.toBeInTheDocument();
    });
  });

  it("resume: a 404 clears the stored entry and shows the form", async () => {
    resumeFromStorage();
    server.use(http.get(`${API}/:id`, () => errorResponse("not_found")));
    renderIntl(<AssessmentFlow />);
    expect(await screen.findByLabelText("Verkkosivusi osoite")).toBeInTheDocument();
    expect(readStored(FLOW_KEY)).toBeNull();
  });

  it("form → create → polling → preview → unlock → report", async () => {
    let unlockBody: unknown;
    server.use(
      http.post(API, () => HttpResponse.json(created, { status: 202 })),
      http.post(`${API}/:id/unlock`, async ({ request }) => {
        unlockBody = await request.json();
        return HttpResponse.json(readyUnlocked);
      }),
    );
    statusSequence(pending, readyLocked);

    const user = userEvent.setup();
    renderIntl(<AssessmentFlow />);
    await user.type(await screen.findByLabelText("Verkkosivusi osoite"), "esimerkki.fi");
    await user.selectOptions(screen.getByLabelText("Toimiala"), "retail");
    await user.selectOptions(screen.getByLabelText("Henkilöstön määrä"), "1-4");
    await user.click(screen.getByRole("button", { name: "Tee kartoitus" }));

    expect(await screen.findByRole("heading", { name: "Kartoitus on käynnissä" })).toBeInTheDocument();
    expect(readStored(FLOW_KEY)).toEqual(created);

    // Preview only (ready-locked)
    const title = await screen.findByRole("heading", { name: readyLocked.preview.title }, { timeout: 5_000 });
    expect(title).toHaveFocus();
    expect(screen.getByText(readyLocked.preview.first_opportunity.how_ai_helps)).toBeInTheDocument();
    const locked = screen.getByTestId("locked-titles");
    for (const tt of readyLocked.preview.other_titles) expect(within(locked).getByText(tt)).toBeInTheDocument();
    expect(screen.getByText("Avaa koko raportti nähdäksesi loput")).toBeInTheDocument();
    expect(screen.queryByText(readyUnlocked.report.honest_note)).not.toBeInTheDocument();

    // Unlock form: verbatim checkbox texts, optional unchecked, privacy link
    const required = screen.getByRole("checkbox", {
      name: "Lähetä raportti sähköpostiini. BizVision voi olla minuun yhteydessä raportin tiimoilta.",
    });
    const optional = screen.getByRole("checkbox", { name: "Saa lähettää yhden muistutusviestin" });
    expect(required).not.toBeChecked();
    expect(optional).not.toBeChecked();
    expect(screen.getByRole("link", { name: "tietosuojaseloste" })).toHaveAttribute("href", "/tietosuoja");
    expect(screen.getByText((_, el) => el?.id === "as-privacy-line" && el.textContent === "Lue tietosuojaseloste.")).toBeInTheDocument();

    // Submit stays enabled; missing consent is caught client-side, nothing sent.
    await user.type(screen.getByLabelText("Nimi"), "Maija Meikäläinen");
    await user.type(screen.getByLabelText("Sähköposti"), "maija@esimerkki.fi");
    const submit = screen.getByRole("button", { name: "Avaa koko raportti" });
    expect(submit).toBeEnabled();
    const before = requestLog.length;
    await user.click(submit);
    expect(screen.getByText("Valitse tämä, jotta voimme avata raportin ja lähettää sen sinulle.")).toBeInTheDocument();
    expect(requestLog.length).toBe(before);

    await user.click(required);
    await user.click(submit);
    expect(await screen.findByRole("heading", { name: readyUnlocked.report.title })).toBeInTheDocument();
    expect(unlockBody).toEqual({
      name: "Maija Meikäläinen",
      email: "maija@esimerkki.fi",
      contact_consent: true,
      reminder_consent: false,
      fax: "",
    });
    expect(
      screen.getByText("Lähetämme linkin raporttiin myös sähköpostiisi. Jos viestiä ei näy, tarkista roskapostikansio."),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/olemme lähettäneet|lähetimme/i);
  }, 30_000);

  it("unlock maps the optional box to reminder_consent", async () => {
    resumeFromStorage();
    statusSequence(readyLocked);
    let unlockBody: { reminder_consent?: boolean } = {};
    server.use(
      http.post(`${API}/:id/unlock`, async ({ request }) => {
        unlockBody = (await request.json()) as typeof unlockBody;
        return HttpResponse.json(readyUnlocked);
      }),
    );
    const user = userEvent.setup();
    renderIntl(<AssessmentFlow />, "en");
    await user.type(await screen.findByLabelText("Name"), "Pat");
    await user.type(screen.getByLabelText("Email"), "pat@example.com");
    await user.click(screen.getByRole("checkbox", { name: "Send the report to my email. BizVision may contact me about the report." }));
    await user.click(screen.getByRole("checkbox", { name: "Send me one reminder email about the assessment" }));
    expect(screen.getByRole("link", { name: "privacy notice" })).toHaveAttribute("href", "/en/privacy");
    await user.click(screen.getByRole("button", { name: "Open the full report" }));
    await waitFor(() => expect(unlockBody.reminder_consent).toBe(true));
    expect(await screen.findByText("We'll also send a link to the report to your email. If you don't see it, check your spam folder.")).toBeInTheDocument();
  });

  it("unlock 409 not_ready goes back to polling", async () => {
    resumeFromStorage();
    statusSequence(readyLocked, writing);
    server.use(http.post(`${API}/:id/unlock`, () => errorResponse("not_ready")));
    const user = userEvent.setup();
    renderIntl(<AssessmentFlow />);
    await user.type(await screen.findByLabelText("Nimi"), "M");
    await user.type(screen.getByLabelText("Sähköposti"), "m@e.fi");
    await user.click(screen.getByRole("checkbox", { name: /Lähetä raportti/ }));
    await user.click(screen.getByRole("button", { name: "Avaa koko raportti" }));
    expect(await screen.findByRole("heading", { name: "Kartoitus on käynnissä" })).toBeInTheDocument();
  });

  it("unlock 429 shows the rate-limit text", async () => {
    resumeFromStorage();
    statusSequence(readyLocked);
    server.use(http.post(`${API}/:id/unlock`, () => errorResponse("rate_limited")));
    const user = userEvent.setup();
    renderIntl(<AssessmentFlow />);
    await user.type(await screen.findByLabelText("Nimi"), "M");
    await user.type(screen.getByLabelText("Sähköposti"), "m@e.fi");
    await user.click(screen.getByRole("checkbox", { name: /Lähetä raportti/ }));
    await user.click(screen.getByRole("button", { name: "Avaa koko raportti" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Tästä verkosta on tehty jo useita kartoituksia. Kokeile uudelleen myöhemmin.",
    );
  });

  describe("insufficient and failed (§5.1, §5.2)", () => {
    const cases: [string, object, string][] = [
      ["unreachable", failedUnreachable, "Emme saaneet yhteyttä sivustoon. Tarkista osoite ja kokeile uudelleen."],
      ["blocked", failedBlocked, "Sivusto esti lukemisen, joten emme voineet tehdä kartoitusta."],
      [
        "robots_disallowed",
        failedRobots,
        "Sivuston asetukset (robots.txt) eivät salli sen lukemista, joten emme tehneet kartoitusta.",
      ],
      ["internal", failedInternal, "Kartoituksessa tapahtui virhe. Kokeile uudelleen."],
    ];

    it.each(cases)("failed/%s shows its text and the audit link, never the code", async (code, fixture, text) => {
      resumeFromStorage();
      statusSequence(fixture);
      renderIntl(<AssessmentFlow />);
      expect(await screen.findByRole("alert")).toHaveTextContent(text);
      expect(screen.getByRole("link", { name: "maksuton tekoälyauditointi" })).toHaveAttribute("href", "/ai-audit");
      expect(document.body.textContent).not.toContain(code);
    });

    it("insufficient shows the message, next step, and 'start a new assessment' clears storage", async () => {
      resumeFromStorage();
      statusSequence(insufficient);
      const user = userEvent.setup();
      renderIntl(<AssessmentFlow />);
      expect(await screen.findByText(insufficient.insufficient.message)).toBeInTheDocument();
      expect(screen.getByText(insufficient.insufficient.next_step.text)).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Varaa maksuton tekoälyauditointi" })).toHaveAttribute(
        "href",
        insufficient.insufficient.next_step.audit_url,
      );
      await user.click(screen.getByRole("button", { name: "Tee uusi kartoitus" }));
      expect(readStored(FLOW_KEY)).toBeNull();
      expect(screen.getByLabelText("Verkkosivusi osoite")).toBeInTheDocument();
    });
  });

  it("a 404 during a live run shows the expired text", async () => {
    server.use(http.post(API, () => HttpResponse.json(created, { status: 202 })));
    let n = 0;
    server.use(
      http.get(`${API}/:id`, () => (n++ === 0 ? HttpResponse.json(pending) : errorResponse("not_found"))),
    );
    const user = userEvent.setup();
    renderIntl(<AssessmentFlow />);
    await user.type(await screen.findByLabelText("Verkkosivusi osoite"), "esimerkki.fi");
    await user.selectOptions(screen.getByLabelText("Toimiala"), "it");
    await user.selectOptions(screen.getByLabelText("Henkilöstön määrä"), "250+");
    await user.click(screen.getByRole("button", { name: "Tee kartoitus" }));
    expect(
      await screen.findByText("Linkki on vanhentunut tai virheellinen. Raportit ovat avattavissa 90 päivää.", {}, { timeout: 6_000 }),
    ).toBeInTheDocument();
    expect(readStored(FLOW_KEY)).toBeNull();
  }, 15_000);
});
