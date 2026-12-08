import { describe, expect, it, vi } from "vitest";
import { ASSESSMENT_LAUNCHED } from "../assessment/launch";
import sitemap, { buildSitemap } from "@/app/sitemap";

// The band's props are what matters here; the real one pulls in Next's router.
vi.mock("@/components/shared/DarkCtaBand", () => ({ default: () => null }));
vi.mock("next-intl/server", () => ({
  getLocale: async () => "en",
  getTranslations: async () => (key: string) => `t:${key}`,
}));

const { default: AssessmentCtaBand } = await import("@/components/assessment/AssessmentCtaBand");

const NEW = /\/kartoitus|\/assessment|\/bot/;
const NEVER = /raportti|lopeta|\/report|unsubscribe/;

describe("launch switch (OFF until launch step 5)", () => {
  it("is off", () => {
    expect(ASSESSMENT_LAUNCHED).toBe(false);
  });

  it("the live sitemap has no assessment or bot URLs", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.filter((u) => NEW.test(u))).toEqual([]);
  });

  it("the CTA bands render nothing", async () => {
    expect(await AssessmentCtaBand({ variant: "home" })).toBeNull();
    expect(await AssessmentCtaBand({ variant: "audit" })).toBeNull();
  });

  describe("when switched on", () => {
    it("adds the flow and bot pages in both locales, with hreflang pairs", () => {
      const entries = buildSitemap(true);
      const urls = entries.map((e) => e.url);
      expect(urls).toEqual(
        expect.arrayContaining([
          "https://www.bizvision.fi/kartoitus",
          "https://www.bizvision.fi/en/assessment",
          "https://www.bizvision.fi/bot",
          "https://www.bizvision.fi/en/bot",
        ]),
      );
      expect(urls.filter((u) => NEVER.test(u))).toEqual([]);
      const flow = entries.find((e) => e.url.endsWith("/kartoitus"))!;
      expect(flow.alternates?.languages).toEqual({
        fi: "https://www.bizvision.fi/kartoitus",
        en: "https://www.bizvision.fi/en/assessment",
        "x-default": "https://www.bizvision.fi/kartoitus",
      });
    });

    it("the CTA band links to the flow page (internal path, i18n Link adds /en)", async () => {
      const el = (await AssessmentCtaBand({ variant: "home", launched: true })) as { props: { ctaHref: string } };
      expect(el.props.ctaHref).toBe("/assessment");
    });
  });
});
