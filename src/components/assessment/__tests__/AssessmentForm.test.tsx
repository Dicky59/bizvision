import { describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import created from "@fixtures/created.json";
import errors from "@fixtures/errors.json";
import { API, errorResponse, http, HttpResponse, requestLog, server, type ErrorName } from "../../../../test/msw";
import { renderIntl } from "../../../../test/render";
import AssessmentForm from "../AssessmentForm";
import { FLOW_KEY, readStored } from "@/lib/assessment/storage";

function acceptCreate() {
  const bodies: unknown[] = [];
  server.use(
    http.post(API, async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json(created, { status: 202 });
    }),
  );
  return bodies;
}

async function fillRequired(user: ReturnType<typeof userEvent.setup>, locale: "fi" | "en" = "fi") {
  const L = locale === "fi"
    ? { url: "Verkkosivusi osoite", industry: "Toimiala", size: "Henkilöstön määrä" }
    : { url: "Your website address", industry: "Industry", size: "Company size" };
  await user.type(screen.getByLabelText(L.url), "  esimerkki.fi  ");
  await user.selectOptions(screen.getByLabelText(L.industry), "retail");
  await user.selectOptions(screen.getByLabelText(L.size), "5-19");
}

describe("AssessmentForm", () => {
  it("shows every §3 field in Finnish: sizes with en dashes, four checkboxes, a 500 counter", () => {
    renderIntl(<AssessmentForm onCreated={() => {}} />);
    expect(screen.getByLabelText("Verkkosivusi osoite")).toBeInTheDocument();
    const industry = screen.getByLabelText("Toimiala");
    expect(within(industry).getAllByRole("option")).toHaveLength(15);
    expect(within(industry).getByRole("option", { name: "Yhdistys tai julkinen sektori" })).toHaveValue("association_public");

    const sizes = within(screen.getByLabelText("Henkilöstön määrä")).getAllByRole("option").slice(1);
    expect(sizes.map((o) => o.textContent)).toEqual([
      "1–4 henkilöä",
      "5–19 henkilöä",
      "20–49 henkilöä",
      "50–249 henkilöä",
      "250+ henkilöä",
    ]);
    expect(sizes.map((o) => (o as HTMLOptionElement).value)).toEqual(["1-4", "5-19", "20-49", "50-249", "250+"]);

    const group = screen.getByRole("group", { name: "Onko sivustollasi jo jokin näistä?" });
    expect(within(group).getAllByRole("checkbox").map((c) => c.getAttribute("value"))).toEqual([
      "chat",
      "booking",
      "client_portal",
      "newsletter",
    ]);
    expect(screen.getByText("Valinnainen. Tämä auttaa meitä ehdottamaan jotain uutta.")).toBeInTheDocument();
    expect(screen.getByLabelText("Mikä yrityksessäsi vie eniten aikaa? (valinnainen)")).toHaveAttribute("maxLength", "500");
    expect(screen.getByText("0/500 merkkiä")).toBeInTheDocument();
  });

  it("labels follow the page locale (en)", () => {
    renderIntl(<AssessmentForm onCreated={() => {}} />, "en");
    expect(screen.getByLabelText("What takes the most time in your company? (optional)")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Does your website already have any of these?" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "50–249 people" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Online booking" })).toBeInTheDocument();
  });

  it("the counter counts characters", async () => {
    const user = userEvent.setup();
    renderIntl(<AssessmentForm onCreated={() => {}} />);
    await user.type(screen.getByLabelText(/vie eniten aikaa/), "Laskutus");
    expect(screen.getByText("8/500 merkkiä")).toBeInTheDocument();
  });

  describe("honeypot (§4.4)", () => {
    it("is off-screen (not display:none), aria-hidden, untabbable, labelled 'leave empty'", async () => {
      renderIntl(<AssessmentForm onCreated={() => {}} />);
      const wrapper = screen.getByTestId("honeypot");
      expect(wrapper).toHaveClass("sr-offscreen");
      expect(wrapper).toHaveAttribute("aria-hidden", "true");
      expect(wrapper).not.toHaveAttribute("hidden");
      expect(wrapper.style.display).not.toBe("none");
      const input = wrapper.querySelector("input")!;
      expect(input).toHaveAttribute("name", "fax");
      expect(input).toHaveAttribute("tabindex", "-1");
      expect(input).toHaveAttribute("autocomplete", "off");
      expect(wrapper.querySelector("label")?.textContent).toContain("Fax");
      expect(wrapper.querySelector("label")?.textContent).toContain("Jätä tämä kenttä tyhjäksi");

      const user = userEvent.setup();
      for (let i = 0; i < 15; i++) {
        await user.tab();
        expect(document.activeElement).not.toBe(input);
      }
    });

    it("is sent as `fax` (empty normally, the bot's value when filled)", async () => {
      const bodies = acceptCreate();
      const user = userEvent.setup();
      renderIntl(<AssessmentForm onCreated={() => {}} />);
      await fillRequired(user);
      await user.click(screen.getByRole("button", { name: "Tee kartoitus" }));
      await waitFor(() => expect(bodies).toHaveLength(1));
      expect(bodies[0]).toMatchObject({ fax: "" });
    });

    it("a filled honeypot is sent as-is", async () => {
      const bodies = acceptCreate();
      const user = userEvent.setup();
      const { container } = renderIntl(<AssessmentForm onCreated={() => {}} />);
      await fillRequired(user);
      const fax = container.querySelector<HTMLInputElement>('input[name="fax"]')!;
      await user.type(fax, "+358 9 123");
      await user.click(screen.getByRole("button", { name: "Tee kartoitus" }));
      await waitFor(() => expect(bodies).toHaveLength(1));
      expect(bodies[0]).toMatchObject({ fax: "+358 9 123" });
    });
  });

  it("sends exactly the §2.1 body, stores {id, token} in sessionStorage only", async () => {
    const bodies = acceptCreate();
    const onCreated = vi.fn();
    const user = userEvent.setup();
    renderIntl(<AssessmentForm onCreated={onCreated} />);
    await fillRequired(user);
    await user.click(screen.getByRole("checkbox", { name: "Uutiskirje" }));
    await user.click(screen.getByRole("checkbox", { name: "Chat" }));
    await user.type(screen.getByLabelText(/vie eniten aikaa/), "  Laskutus  ");
    await user.click(screen.getByRole("button", { name: "Tee kartoitus" }));

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(created));
    expect(bodies).toEqual([
      {
        url: "esimerkki.fi",
        industry: "retail",
        company_size: "5-19",
        pain_point: "Laskutus",
        visitor_has: ["chat", "newsletter"],
        language: "fi",
        fax: "",
      },
    ]);
    expect(readStored(FLOW_KEY)).toEqual(created);
    expect(window.localStorage.length).toBe(0);
    expect(document.cookie).toBe("");
  });

  it("language matches the page locale; empty pain point → null, no boxes → []", async () => {
    const bodies = acceptCreate();
    const user = userEvent.setup();
    renderIntl(<AssessmentForm onCreated={() => {}} />, "en");
    await fillRequired(user, "en");
    await user.type(screen.getByLabelText(/most time/), "   ");
    await user.click(screen.getByRole("button", { name: "Start the assessment" }));
    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toEqual({
      url: "esimerkki.fi",
      industry: "retail",
      company_size: "5-19",
      pain_point: null,
      visitor_has: [],
      language: "en",
      fax: "",
    });
  });

  it("validates required fields client-side and sends nothing", async () => {
    const user = userEvent.setup();
    renderIntl(<AssessmentForm onCreated={() => {}} />);
    await user.click(screen.getByRole("button", { name: "Tee kartoitus" }));
    expect(screen.getAllByText("Tämä kenttä on pakollinen.")).toHaveLength(3);
    expect(screen.getByLabelText("Verkkosivusi osoite")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Verkkosivusi osoite")).toHaveFocus();
    expect(requestLog).toHaveLength(0);
  });

  it("prevents double submits while the request is in flight", async () => {
    let calls = 0;
    let release!: () => void;
    server.use(
      http.post(API, async () => {
        calls++;
        await new Promise<void>((r) => (release = r));
        return HttpResponse.json(created, { status: 202 });
      }),
    );
    const user = userEvent.setup();
    renderIntl(<AssessmentForm onCreated={() => {}} />);
    await fillRequired(user);
    const button = screen.getByRole("button", { name: "Tee kartoitus" });
    await user.click(button);
    expect(screen.getByRole("button", { name: "Aloitetaan…" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Aloitetaan…" }));
    screen.getByRole("button", { name: "Aloitetaan…" }).closest("form")!.requestSubmit();
    await waitFor(() => expect(calls).toBe(1));
    release();
    await waitFor(() => expect(screen.getByRole("button", { name: "Tee kartoitus" })).toBeEnabled());
    expect(calls).toBe(1);
  });

  describe("create errors (§5.1)", () => {
    const fi: Record<string, string> = {
      forbidden:
        "Kartoitus ei ole juuri nyt käytettävissä. Kokeile myöhemmin uudelleen tai varaa maksuton tekoälyauditointi.",
      rate_limited: "Tästä verkosta on tehty jo useita kartoituksia. Kokeile uudelleen myöhemmin.",
      daily_cap:
        "Kartoituksia on tänään tehty enimmäismäärä. Kokeile huomenna uudelleen tai varaa maksuton tekoälyauditointi.",
      unavailable: "Palvelu on tilapäisesti poissa käytöstä. Kokeile hetken päästä uudelleen.",
      not_found: "Palvelu on tilapäisesti poissa käytöstä. Kokeile hetken päästä uudelleen.",
      not_ready: "Palvelu on tilapäisesti poissa käytöstä. Kokeile hetken päästä uudelleen.",
    };

    async function submitWith(name: ErrorName | "network", locale: "fi" | "en" = "fi") {
      server.use(http.post(API, () => (name === "network" ? HttpResponse.error() : errorResponse(name))));
      const user = userEvent.setup();
      renderIntl(<AssessmentForm onCreated={() => {}} />, locale);
      await fillRequired(user, locale);
      await user.click(screen.getByRole("button", { name: locale === "fi" ? "Tee kartoitus" : "Start the assessment" }));
      return user;
    }

    it.each(Object.keys(fi))("%s shows its text", async (name) => {
      await submitWith(name as ErrorName);
      expect(await screen.findByRole("alert")).toHaveTextContent(fi[name]);
    });

    it("403 links 'maksuton tekoälyauditointi' to the audit page (fi and en)", async () => {
      await submitWith("forbidden");
      const link = within(await screen.findByRole("alert")).getByRole("link", { name: "maksuton tekoälyauditointi" });
      expect(link).toHaveAttribute("href", "/ai-audit");
    });

    it("403 in English", async () => {
      await submitWith("forbidden", "en");
      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent(
        "The assessment is not available right now. Please try again later or book the free AI audit.",
      );
      expect(within(alert).getByRole("link", { name: "the free AI audit" })).toHaveAttribute("href", "/en/ai-audit");
    });

    it("daily_cap links the audit too", async () => {
      await submitWith("daily_cap", "en");
      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent("Today's assessments are fully booked. Please try again tomorrow or book the free AI audit.");
      expect(within(alert).getByRole("link")).toHaveAttribute("href", "/en/ai-audit");
    });

    it("a network error shows 'temporarily unavailable'", async () => {
      await submitWith("network");
      expect(await screen.findByRole("alert")).toHaveTextContent(fi.unavailable);
    });

    it("invalid_url is a field error on the address", async () => {
      await submitWith("invalid_url");
      const url = screen.getByLabelText("Verkkosivusi osoite");
      await waitFor(() => expect(url).toHaveAttribute("aria-invalid", "true"));
      expect(screen.getByText("Tarkista verkkosivun osoite, esimerkiksi esimerkki.fi.")).toBeInTheDocument();
      expect(url).toHaveAccessibleDescription("Tarkista verkkosivun osoite, esimerkiksi esimerkki.fi.");
    });

    it("invalid_request marks the named fields", async () => {
      server.use(
        http.post(API, () => HttpResponse.json({ error: { code: "invalid_request", fields: ["industry"] } }, { status: 422 })),
      );
      const user = userEvent.setup();
      renderIntl(<AssessmentForm onCreated={() => {}} />);
      await fillRequired(user);
      await user.click(screen.getByRole("button", { name: "Tee kartoitus" }));
      await waitFor(() => expect(screen.getByLabelText("Toimiala")).toHaveAttribute("aria-invalid", "true"));
      expect(screen.getByText("Tarkista tämä kenttä.")).toBeInTheDocument();
    });

    it("never shows a raw error code", async () => {
      for (const name of Object.keys(errors) as ErrorName[]) {
        await submitWith(name);
        await waitFor(() => expect(screen.getByRole("button", { name: "Tee kartoitus" })).toBeEnabled());
        expect(document.body.textContent).not.toMatch(new RegExp(`\\b${name}\\b`));
        document.body.innerHTML = "";
      }
    });
  });
});
