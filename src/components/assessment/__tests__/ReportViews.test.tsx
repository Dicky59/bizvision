import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import readyUnlocked from "@fixtures/ready-unlocked.json";
import readyUnlockedEn from "@fixtures/ready-unlocked-en.json";
import readyLocked from "@fixtures/ready-locked.json";
import { renderIntl } from "../../../../test/render";
import { PreviewView, ReportView } from "../ReportViews";
import type { Report } from "@/lib/assessment/types";

const FI = readyUnlocked.report as Report;
const EN = readyUnlockedEn.report as Report;

describe("report rendering (§5.2)", () => {
  it("renders API text as plain text: no HTML, no Markdown, line breaks kept", () => {
    const hostile: Report = {
      ...FI,
      title: "<img src=x onerror=alert(1)> **Otsikko**",
      company_summary: "Rivi 1\nRivi 2 <script>alert(1)</script> [linkki](https://evil.example)",
      opportunities: [{ ...FI.opportunities[0], how_ai_helps: "<b>lihava</b> _kursiivi_" }],
    };
    const { container } = renderIntl(<ReportView report={hostile} headingId="h" />);
    expect(container.querySelector("img, script, b, strong, em")).toBeNull();
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("<img src=x onerror=alert(1)> **Otsikko**");
    const summary = screen.getByText(/Rivi 1/);
    expect(summary.textContent).toBe(hostile.company_summary);
    expect(summary).toHaveClass("whitespace-pre-line");
    expect(screen.queryByRole("link", { name: "linkki" })).toBeNull();
    expect(screen.getByText("<b>lihava</b> _kursiivi_")).toBeInTheDocument();
  });

  it("shows every section of the Finnish report", () => {
    renderIntl(<ReportView report={FI} headingId="h" />);
    for (const h of ["Yrityksesi lyhyesti", "Mahdollisuudet", "Kertomasi aikaa vievä työ", "Mistä aloittaa", "Seuraava askel"]) {
      expect(screen.getByRole("heading", { name: h })).toBeInTheDocument();
    }
    expect(screen.getByText(FI.pain_point_note)).toBeInTheDocument();
    expect(screen.getAllByText(FI.where_to_start.process_name).length).toBeGreaterThan(0);
    expect(screen.getByText(FI.honest_note)).toHaveClass("text-taupe");
    expect(screen.getByText("Raportointiautomaatio")).toBeInTheDocument();
    const cta = screen.getByRole("link", { name: "Varaa maksuton tekoälyauditointi" });
    expect(cta).toHaveAttribute("href", FI.next_step.audit_url);
  });

  it("hours: range with en dash and '(arvio)', Finnish decimal comma", () => {
    renderIntl(<ReportView report={FI} headingId="h" />);
    expect(screen.getByText((_, el) => el?.tagName === "P" && el.textContent === "Arvioitu aika: 2–4 h/vko (arvio)")).toBeInTheDocument();
    expect(screen.getByText((_, el) => el?.tagName === "P" && el.textContent === "Arvioitu aika: 0,5–1,5 h/vko (arvio)")).toBeInTheDocument();
  });

  it("hours in English: '(estimate)' and a decimal point", () => {
    renderIntl(<ReportView report={EN} headingId="h" />, "en");
    expect(screen.getByText((_, el) => el?.tagName === "P" && el.textContent === "Estimated time: 1–2.5 h/week (estimate)")).toBeInTheDocument();
  });

  it("hides pain_point_note when empty and builds_on_existing when empty", () => {
    renderIntl(<ReportView report={EN} headingId="h" />, "en");
    expect(screen.queryByTestId("pain-point-note")).toBeNull();
    expect(screen.queryByText("What you told us takes time")).toBeNull();
    expect(screen.queryByText("Builds on what you have")).toBeNull();
  });

  it("shows builds_on_existing when present", () => {
    const r: Report = { ...EN, opportunities: [{ ...EN.opportunities[0], builds_on_existing: "Extends your booking page." }] };
    renderIntl(<ReportView report={r} headingId="h" />, "en");
    expect(screen.getByText("Builds on what you have")).toBeInTheDocument();
    expect(screen.getByText("Extends your booking page.")).toBeInTheDocument();
  });

  it("only an https audit_url becomes a link; otherwise the audit is still offered", () => {
    const r: Report = { ...FI, next_step: { text: "Varaa aika.", audit_url: "javascript:alert(1)" } };
    renderIntl(<ReportView report={r} headingId="h" />);
    for (const a of screen.getAllByRole("link")) expect(a.getAttribute("href")).not.toContain("javascript");
    expect(screen.getByRole("link", { name: "maksuton tekoälyauditointi" })).toHaveAttribute("href", "/ai-audit");
  });

  it("an English report on a Finnish page: lang=en on the report, page chrome stays Finnish", () => {
    renderIntl(<ReportView report={EN} headingId="h" />, "fi");
    const article = screen.getByRole("article", { name: EN.title });
    expect(article).toHaveAttribute("lang", "en");
    const heading = screen.getByRole("heading", { name: "Mahdollisuudet" });
    expect(heading).toHaveAttribute("lang", "fi");
    expect(screen.getByText((_, el) => el?.tagName === "P" && el.textContent === "Arvioitu aika: 2–4 h/vko (arvio)")).toHaveAttribute("lang", "fi");
  });

  it("preview: title, summary, the first opportunity in full, other titles as locked items", () => {
    const p = readyLocked.preview;
    renderIntl(<PreviewView preview={p as never} reportLang="fi" headingId="h" />);
    expect(screen.getByRole("heading", { name: p.title })).toBeInTheDocument();
    expect(screen.getByText(p.company_summary)).toBeInTheDocument();
    expect(screen.getByText(p.first_opportunity.why_time_consuming)).toBeInTheDocument();
    expect(screen.getByText(p.first_opportunity.how_ai_helps)).toBeInTheDocument();
    const items = within(screen.getByTestId("locked-titles")).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual(p.other_titles.map((t) => `${t}(lukittu)`));
    expect(screen.getByText("Avaa koko raportti nähdäksesi loput")).toBeInTheDocument();
  });
});
