import type { MetadataRoute } from "next";
import { ASSESSMENT_LAUNCHED } from "@/lib/assessment/launch";
import { localizedPath, privacyPath, splitSlugPath } from "@/lib/seo";

const base = "https://www.bizvision.fi";

type Page = { path: string; fiPath?: string; priority: number };

export function sitemapPages(launched: boolean): Page[] {
  const pages: Page[] = [
    { path: "", priority: 1 },
    { path: "/ai-audit", priority: 0.9 },
    { path: "/digital-development", priority: 0.8 },
    { path: "/ai-automation", priority: 0.8 },
    { path: "/consulting-architecture", priority: 0.8 },
    { path: "/about", priority: 0.7 },
    // Different slug per locale: /tietosuoja and /en/privacy.
    { path: privacyPath("en"), fiPath: privacyPath("fi"), priority: 0.3 },
  ];
  // Assessment flow and bot pages join at launch (A6 contract §4, launch step 5).
  // The report and unsubscribe pages are never listed.
  if (launched) {
    pages.push(
      { path: splitSlugPath("assessment", "en"), fiPath: splitSlugPath("assessment", "fi"), priority: 0.8 },
      { path: "/bot", priority: 0.3 },
    );
  }
  return pages;
}

export function buildSitemap(launched: boolean): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return sitemapPages(launched).flatMap(({ path, fiPath, priority }) => {
    const fiUrl = `${base}${localizedPath("fi", fiPath ?? path)}`;
    const enUrl = `${base}${localizedPath("en", path)}`;
    // Finnish is the default locale, so x-default points at the unprefixed URL.
    const alternates = { languages: { fi: fiUrl, en: enUrl, "x-default": fiUrl } };

    return [fiUrl, enUrl].map((url) => ({
      url,
      lastModified,
      changeFrequency: "monthly" as const,
      priority,
      alternates,
    }));
  });
}

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(ASSESSMENT_LAUNCHED);
}
