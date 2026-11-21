import { getTranslations } from "next-intl/server";
import DarkCtaBand from "@/components/shared/DarkCtaBand";

/** Lead-magnet CTA pointing at /ai-audit. Copy lives in the `AuditCta` namespace. */
export default async function AuditCtaBand() {
  const t = await getTranslations("AuditCta");

  return (
    <DarkCtaBand
      variant="light"
      eyebrow={t("eyebrow")}
      heading={t("heading")}
      body={t("body")}
      ctaLabel={t("cta")}
      ctaHref="/ai-audit"
    />
  );
}
