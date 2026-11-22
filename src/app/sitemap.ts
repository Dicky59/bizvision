import type { MetadataRoute } from "next";
import { localizedPath, privacyPath } from "@/lib/seo";

const base = "https://www.bizvision.fi";

const pages: { path: string; fiPath?: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/ai-audit", priority: 0.9 },
  { path: "/digital-development", priority: 0.8 },
  { path: "/ai-automation", priority: 0.8 },
  { path: "/consulting-architecture", priority: 0.8 },
  { path: "/about", priority: 0.7 },
  // Different slug per locale: /tietosuoja and /en/privacy.
  { path: privacyPath("en"), fiPath: privacyPath("fi"), priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return pages.flatMap(({ path, fiPath, priority }) => {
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
