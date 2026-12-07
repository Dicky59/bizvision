import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

type Locale = (typeof routing.locales)[number];

/** Locale-prefixed path under the as-needed scheme: default locale (fi) is unprefixed. */
export function localizedPath(locale: string, path: string): string {
  if (locale === routing.defaultLocale) return path || "/";
  return `/${locale}${path}`;
}

/** Canonical + hreflang (fi, en, x-default → unprefixed Finnish) + OG locale. */
export function localizedMeta(
  locale: string,
  path: string,
  { title, description }: { title: string; description: string },
): Metadata {
  const canonical = localizedPath(locale, path);
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        fi: localizedPath("fi" satisfies Locale, path),
        en: localizedPath("en" satisfies Locale, path),
        "x-default": localizedPath(routing.defaultLocale, path),
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "BizVision",
      type: "website",
      locale: locale === "fi" ? "fi_FI" : "en_GB",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BizVision" }],
    },
    twitter: { title, description },
  };
}

/**
 * Pages whose slug differs per locale. Each is a separate route folder limited
 * to its locale (generateStaticParams + dynamicParams=false). Paths are the
 * internal, unprefixed ones; use localizedPath() for the public URL.
 */
export const SPLIT_SLUGS = {
  privacy: { fi: "/tietosuoja", en: "/privacy" },
  assessment: { fi: "/kartoitus", en: "/assessment" },
  assessmentReport: { fi: "/kartoitus/raportti", en: "/assessment/report" },
  assessmentUnsubscribe: { fi: "/kartoitus/lopeta", en: "/assessment/unsubscribe" },
} as const;

export type SplitSlug = keyof typeof SPLIT_SLUGS;

export function splitSlugPath(key: SplitSlug, locale: string): string {
  return locale === "fi" ? SPLIT_SLUGS[key].fi : SPLIT_SLUGS[key].en;
}

/** Which split-slug page an internal pathname is (either locale's slug), if any. */
export function matchSplitSlug(pathname: string): SplitSlug | null {
  for (const [key, slugs] of Object.entries(SPLIT_SLUGS) as [SplitSlug, { fi: string; en: string }][]) {
    if (pathname === slugs.fi || pathname === slugs.en) return key;
  }
  return null;
}

/**
 * Metadata for a split-slug page. Indexed pages get canonical + hreflang
 * (x-default → Finnish); `index: false` pages get noindex and no alternates.
 */
export function splitSlugMeta(
  key: SplitSlug,
  locale: string,
  { title, description, index = true }: { title: string; description: string; index?: boolean },
): Metadata {
  const isFi = locale === "fi";
  if (!index) {
    return { title, description, robots: { index: false, follow: false } };
  }
  const fi = localizedPath("fi", SPLIT_SLUGS[key].fi);
  const en = localizedPath("en", SPLIT_SLUGS[key].en);
  const canonical = isFi ? fi : en;
  return {
    title,
    description,
    alternates: { canonical, languages: { fi, en, "x-default": fi } },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "BizVision",
      type: "website",
      locale: isFi ? "fi_FI" : "en_GB",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BizVision" }],
    },
    twitter: { title, description },
  };
}

/** The privacy notice has a different slug per locale: /tietosuoja (fi), /en/privacy (en). */
export function privacyPath(locale: string): string {
  return splitSlugPath("privacy", locale);
}

export function privacyMeta(locale: string): Metadata {
  const isFi = locale === "fi";
  return splitSlugMeta("privacy", locale, {
    title: isFi ? "Tietosuojaseloste | BizVision" : "Privacy notice | BizVision",
    description: isFi
      ? "Miten BizVision Oy käsittelee henkilötietoja verkkosivustolla, lomakkeissa, ajanvarauksessa ja chat-avustajassa."
      : "How BizVision Oy processes personal data on the website, in forms, appointment booking and the chat assistant.",
  });
}
