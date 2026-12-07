import { localizedPath, splitSlugPath } from "@/lib/seo";

const PAGE_SLUG = {
  flow: "assessment",
  report: "assessmentReport",
  unsubscribe: "assessmentUnsubscribe",
} as const;

export type AssessmentPage = keyof typeof PAGE_SLUG;

function loc(locale: string): "fi" | "en" {
  return locale === "en" ? "en" : "fi";
}

/** Public URL path for an assessment page ("/kartoitus", "/en/assessment"…). */
export function assessmentHref(page: AssessmentPage, locale: string): string {
  return localizedPath(loc(locale), splitSlugPath(PAGE_SLUG[page], loc(locale)));
}

export function auditHref(locale: string): string {
  return localizedPath(loc(locale), "/ai-audit");
}

export function privacyHref(locale: string): string {
  return localizedPath(loc(locale), splitSlugPath("privacy", loc(locale)));
}

export function botHref(locale: string): string {
  return localizedPath(loc(locale), "/bot");
}
