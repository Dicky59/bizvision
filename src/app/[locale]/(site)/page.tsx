import type { Metadata } from "next";
import { localizedMeta } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import HeroSection from "@/components/homepage/HeroSection";
import ProblemSection from "@/components/homepage/ProblemSection";
import ServicesSection from "@/components/homepage/ServicesSection";
import WhySection from "@/components/homepage/WhySection";
import ClientsSection from "@/components/homepage/ClientsSection";
import ProcessSection from "@/components/homepage/ProcessSection";
import GuaranteesSection from "@/components/homepage/GuaranteesSection";
import ExperienceSection from "@/components/homepage/ExperienceSection";
import ClosingCtaSection from "@/components/homepage/ClosingCtaSection";
import AuditCtaBand from "@/components/shared/AuditCtaBand";
import AssessmentCtaBand from "@/components/assessment/AssessmentCtaBand";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "HomePage.meta" });
  const title = t("title");
  const description = t("description");
  return localizedMeta(locale, "", { title, description });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <HeroSection />
      <ProblemSection />
      <ServicesSection />
      <WhySection />
      <ClientsSection />
      <ProcessSection />
      <GuaranteesSection />
      <ExperienceSection />
      {/* Renders nothing until the assessment launches. */}
      <AssessmentCtaBand variant="home" />
      <AuditCtaBand />
      <ClosingCtaSection />
    </>
  );
}
