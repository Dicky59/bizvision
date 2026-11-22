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

/** The privacy notice has a different slug per locale: /tietosuoja (fi), /en/privacy (en). */
const PRIVACY_PATHS = { fi: "/tietosuoja", en: "/privacy" } as const;

export function privacyPath(locale: string): string {
  return locale === "fi" ? PRIVACY_PATHS.fi : PRIVACY_PATHS.en;
}

export function privacyMeta(locale: string): Metadata {
  const isFi = locale === "fi";
  const title = isFi ? "Tietosuojaseloste | BizVision" : "Privacy notice | BizVision";
  const description = isFi
    ? "Miten BizVision Oy käsittelee henkilötietoja verkkosivustolla, lomakkeissa, ajanvarauksessa ja chat-avustajassa."
    : "How BizVision Oy processes personal data on the website, in forms, appointment booking and the chat assistant.";
  const fi = localizedPath("fi", PRIVACY_PATHS.fi);
  const en = localizedPath("en", PRIVACY_PATHS.en);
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
