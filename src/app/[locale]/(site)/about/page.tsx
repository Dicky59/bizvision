import type { Metadata } from "next";
import { localizedMeta } from "@/lib/seo";
import { getTranslations, setRequestLocale } from "next-intl/server";
import HeroSection from "@/components/about/HeroSection";
import BackgroundSection from "@/components/about/BackgroundSection";
import PhilosophySection from "@/components/about/PhilosophySection";
import WorkingModelSection from "@/components/about/WorkingModelSection";
import ContactSection from "@/components/about/ContactSection";
import ProcessSection from "@/components/about/ProcessSection";
import CtaSection from "@/components/about/CtaSection";

type Props = {
  params: Promise<{ locale: string }>;
};

const PATH = "/about";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About.meta" });
  const title = t("title");
  const description = t("description");
  return localizedMeta(locale, PATH, { title, description });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <HeroSection />
      <BackgroundSection />
      <PhilosophySection />
      <WorkingModelSection />
      <ContactSection />
      <ProcessSection />
      <CtaSection />
    </>
  );
}
