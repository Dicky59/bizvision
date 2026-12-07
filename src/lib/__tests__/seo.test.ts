import { describe, expect, it } from "vitest";
import { matchSplitSlug, privacyMeta, privacyPath, splitSlugMeta, splitSlugPath } from "../seo";
import { assessmentHref, auditHref, botHref, privacyHref } from "../assessment/paths";

describe("split slugs", () => {
  it("maps each page to its per-locale slug", () => {
    expect(splitSlugPath("assessment", "fi")).toBe("/kartoitus");
    expect(splitSlugPath("assessment", "en")).toBe("/assessment");
    expect(splitSlugPath("assessmentReport", "en")).toBe("/assessment/report");
    expect(splitSlugPath("assessmentUnsubscribe", "fi")).toBe("/kartoitus/lopeta");
    expect(privacyPath("fi")).toBe("/tietosuoja");
    expect(privacyPath("en")).toBe("/privacy");
  });

  it("recognises either locale's slug (locale switcher)", () => {
    expect(matchSplitSlug("/kartoitus/raportti")).toBe("assessmentReport");
    expect(matchSplitSlug("/assessment/report")).toBe("assessmentReport");
    expect(matchSplitSlug("/privacy")).toBe("privacy");
    expect(matchSplitSlug("/about")).toBeNull();
  });

  it("public hrefs: fi unprefixed, en under /en", () => {
    expect(assessmentHref("flow", "fi")).toBe("/kartoitus");
    expect(assessmentHref("flow", "en")).toBe("/en/assessment");
    expect(assessmentHref("report", "fi")).toBe("/kartoitus/raportti");
    expect(assessmentHref("unsubscribe", "en")).toBe("/en/assessment/unsubscribe");
    expect(auditHref("fi")).toBe("/ai-audit");
    expect(auditHref("en")).toBe("/en/ai-audit");
    expect(privacyHref("fi")).toBe("/tietosuoja");
    expect(privacyHref("en")).toBe("/en/privacy");
    expect(botHref("fi")).toBe("/bot");
    expect(botHref("en")).toBe("/en/bot");
  });

  it("indexed pages get canonical + hreflang with x-default → Finnish", () => {
    const m = splitSlugMeta("assessment", "en", { title: "T", description: "D" });
    expect(m.alternates).toEqual({
      canonical: "/en/assessment",
      languages: { fi: "/kartoitus", en: "/en/assessment", "x-default": "/kartoitus" },
    });
    expect(m.robots).toBeUndefined();
  });

  it("noindex pages get robots noindex and no alternates", () => {
    const m = splitSlugMeta("assessmentReport", "fi", { title: "T", description: "D", index: false });
    expect(m.robots).toEqual({ index: false, follow: false });
    expect(m.alternates).toBeUndefined();
  });

  it("privacy metadata is unchanged by the refactor", () => {
    expect(privacyMeta("fi").alternates).toEqual({
      canonical: "/tietosuoja",
      languages: { fi: "/tietosuoja", en: "/en/privacy", "x-default": "/tietosuoja" },
    });
  });
});
