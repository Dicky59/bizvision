import type { Metadata } from "next";
import { localizedMeta } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import HeroSection from "@/components/ai-automation/HeroSection";
import AgentsExplainerSection from "@/components/ai-automation/AgentsExplainerSection";
import BusinessValueSection from "@/components/ai-automation/BusinessValueSection";
import UseCasesSection from "@/components/ai-automation/UseCasesSection";
import SecureDeploymentSection from "@/components/ai-automation/SecureDeploymentSection";
import ProcessSection from "@/components/ai-automation/ProcessSection";
import CtaSection from "@/components/ai-automation/CtaSection";
import AuditCtaBand from "@/components/shared/AuditCtaBand";

type Props = {
  params: Promise<{ locale: string }>;
};

const PATH = "/ai-automation";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AiAutomation.meta" });
  const title = t("title");
  const description = t("description");
  return localizedMeta(locale, PATH, { title, description });
}

export default async function AiAutomationPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <HeroSection />
      <AgentsExplainerSection />
      <BusinessValueSection />
      <UseCasesSection />
      <SecureDeploymentSection />
      <ProcessSection />
      <AuditCtaBand />
      <CtaSection />
    </>
  );
}
