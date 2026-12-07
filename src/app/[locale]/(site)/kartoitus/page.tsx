import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import FlowPage, { flowMetadata } from "@/components/assessment/FlowPage";

type Props = { params: Promise<{ locale: string }> };

// Finnish only: /kartoitus. English lives at /en/assessment.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "fi" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return flowMetadata(locale);
}

export default async function KartoitusPage({ params }: Props) {
  const { locale } = await params;
  if (locale !== "fi") notFound();
  setRequestLocale(locale);
  return <FlowPage locale={locale} />;
}
