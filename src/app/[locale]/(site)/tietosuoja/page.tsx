import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import LegalDocument from "@/components/legal/LegalDocument";
import { privacyMeta } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

// Finnish notice only: /tietosuoja. English lives at /en/privacy.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "fi" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return privacyMeta(locale);
}

export default async function TietosuojaPage({ params }: Props) {
  const { locale } = await params;
  if (locale !== "fi") notFound();
  setRequestLocale(locale);
  return <LegalDocument file="tietosuojaseloste-fi.md" />;
}
