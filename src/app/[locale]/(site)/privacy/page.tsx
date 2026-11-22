import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import LegalDocument from "@/components/legal/LegalDocument";
import { privacyMeta } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

// English notice only: /en/privacy. Finnish lives at /tietosuoja.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "en" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return privacyMeta(locale);
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  if (locale !== "en") notFound();
  setRequestLocale(locale);
  return <LegalDocument file="privacy-notice-en.md" />;
}
