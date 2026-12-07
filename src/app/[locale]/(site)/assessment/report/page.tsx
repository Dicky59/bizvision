import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import ReportPage from "@/components/assessment/ReportPage";
import TokenPageShell, { tokenPageMetadata } from "@/components/assessment/TokenPageShell";

type Props = { params: Promise<{ locale: string }> };

// English only. Opened from emailed links: /en/assessment/report#<token>. noindex.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "en" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return tokenPageMetadata(locale, "report");
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "en") notFound();
  setRequestLocale(locale);
  return (
    <TokenPageShell locale={locale} heading="reportPage">
      <ReportPage />
    </TokenPageShell>
  );
}
