import type { Metadata } from "next";
import { localizedMeta } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import HeroSection from "@/components/consulting-architecture/HeroSection";
import WhereIHelpSection from "@/components/consulting-architecture/WhereIHelpSection";
import ComparisonSection from "@/components/consulting-architecture/ComparisonSection";
import PublicSectorSection from "@/components/consulting-architecture/PublicSectorSection";
import ProcessSection from "@/components/consulting-architecture/ProcessSection";
import CtaSection from "@/components/consulting-architecture/CtaSection";
import AuditCtaBand from "@/components/shared/AuditCtaBand";

type Props = {
  params: Promise<{ locale: string }>;
};

const PATH = "/consulting-architecture";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Consulting.meta" });
  const title = t("title");
  const description = t("description");
  return localizedMeta(locale, PATH, { title, description });
}

export default async function ConsultingArchitecturePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <HeroSection />
      <WhereIHelpSection />
      <ComparisonSection />
      <PublicSectorSection />
      <ProcessSection />
      <AuditCtaBand />
      <CtaSection />
    </>
  );
}
