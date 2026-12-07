import { localizedPath } from "@/lib/seo";

/** Internal (unprefixed) route per locale; the page folders follow these. */
export const ASSESSMENT_SLUGS = {
  flow: { fi: "/kartoitus", en: "/assessment" },
  report: { fi: "/kartoitus/raportti", en: "/assessment/report" },
  unsubscribe: { fi: "/kartoitus/lopeta", en: "/assessment/unsubscribe" },
} as const;

export type AssessmentPage = keyof typeof ASSESSMENT_SLUGS;

function loc(locale: string): "fi" | "en" {
  return locale === "en" ? "en" : "fi";
}

/** Public URL path for an assessment page ("/kartoitus", "/en/assessment"…). */
export function assessmentHref(page: AssessmentPage, locale: string): string {
  return localizedPath(loc(locale), ASSESSMENT_SLUGS[page][loc(locale)]);
}

export function auditHref(locale: string): string {
  return localizedPath(loc(locale), "/ai-audit");
}

export function privacyHref(locale: string): string {
  return loc(locale) === "fi" ? "/tietosuoja" : "/en/privacy";
}

export function botHref(locale: string): string {
  return localizedPath(loc(locale), "/bot");
}
