import { getLocale, getTranslations } from "next-intl/server";
import DarkCtaBand from "@/components/shared/DarkCtaBand";
import { ASSESSMENT_LAUNCHED } from "@/lib/assessment/launch";
import { splitSlugPath } from "@/lib/seo";

/**
 * CTA into the assessment flow, on the home page and /ai-audit. Renders
 * nothing until launch (ASSESSMENT_LAUNCHED, launch step 5).
 */
export default async function AssessmentCtaBand({
  variant,
  launched = ASSESSMENT_LAUNCHED,
}: {
  variant: "home" | "audit";
  /** Test seam; pages never pass this. */
  launched?: boolean;
}) {
  if (!launched) return null;
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: `Assessment.cta.${variant}` });
  return (
    <DarkCtaBand
      variant="light"
      eyebrow={t("eyebrow")}
      heading={t("heading")}
      body={t("body")}
      ctaLabel={t("button")}
      // Internal path; the i18n Link inside adds /en for English.
      ctaHref={splitSlugPath("assessment", locale)}
    />
  );
}
