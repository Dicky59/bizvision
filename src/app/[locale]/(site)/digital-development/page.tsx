import type { Metadata } from "next";
import { localizedMeta } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import HeroSection from "@/components/digital-development/HeroSection";
import WhatWeBuildSection from "@/components/digital-development/WhatWeBuildSection";
import HowWeBuildItSection from "@/components/digital-development/HowWeBuildItSection";
import WhoItsForSection from "@/components/digital-development/WhoItsForSection";
import ProcessSection from "@/components/digital-development/ProcessSection";
import CtaSection from "@/components/digital-development/CtaSection";
import AuditCtaBand from "@/components/shared/AuditCtaBand";

type Props = {
  params: Promise<{ locale: string }>;
};

const PATH = "/digital-development";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "DigitalDevelopment.meta" });
  const title = t("title");
  const description = t("description");
  return localizedMeta(locale, PATH, { title, description });
}

export default async function DigitalDevelopmentPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <HeroSection />
      <WhatWeBuildSection />
      <HowWeBuildItSection />
      <WhoItsForSection />
      <ProcessSection />
      <AuditCtaBand />
      <CtaSection />
    </>
  );
}
