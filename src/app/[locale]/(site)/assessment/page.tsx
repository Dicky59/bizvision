import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import FlowPage, { flowMetadata } from "@/components/assessment/FlowPage";

type Props = { params: Promise<{ locale: string }> };

// English only: /en/assessment. Finnish lives at /kartoitus.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "en" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return flowMetadata(locale);
}

export default async function AssessmentPage({ params }: Props) {
  const { locale } = await params;
  if (locale !== "en") notFound();
  setRequestLocale(locale);
  return <FlowPage locale={locale} />;
}
