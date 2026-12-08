import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import UnsubscribePage from "@/components/assessment/UnsubscribePage";
import TokenPageShell, { tokenPageMetadata } from "@/components/assessment/TokenPageShell";

type Props = { params: Promise<{ locale: string }> };

// Finnish only. Opened from emailed links: /kartoitus/lopeta#<token>. noindex.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: "fi" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return tokenPageMetadata(locale, "unsubscribe");
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "fi") notFound();
  setRequestLocale(locale);
  return (
    <TokenPageShell locale={locale} heading="unsubscribe">
      <UnsubscribePage />
    </TokenPageShell>
  );
}
