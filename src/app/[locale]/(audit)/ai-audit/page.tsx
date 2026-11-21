import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import AuditPageShell from "@/components/ai-audit/AuditPageShell";
import type { AuditContent } from "@/components/ai-audit/types";
import { localizedMeta, localizedPath } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

const PATH = "/ai-audit";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AiAudit.meta" });
  return localizedMeta(locale, PATH, {
    title: t("title"),
    description: t("description"),
  });
}

export default async function AiAuditPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "AiAudit" });

  // Page copy is structured data (arrays of rows/steps), so read the raw
  // message objects instead of formatting each string.
  const content: AuditContent = {
    nav: t.raw("nav"),
    hero: t.raw("hero"),
    painPoints: t.raw("painPoints"),
    process: t.raw("process"),
    whoItsFor: t.raw("whoItsFor"),
    credibility: t.raw("credibility"),
    request: t.raw("request"),
    faq: t.raw("faq"),
    footer: t.raw("footer"),
  };

  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t("meta.title"),
    description: t("meta.description"),
    url: `https://www.bizvision.fi${localizedPath(locale, PATH)}`,
    inLanguage: locale,
    isPartOf: { "@type": "WebSite", name: "BizVision", url: "https://www.bizvision.fi" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <AuditPageShell content={content} locale={locale === "fi" ? "fi" : "en"} />
    </>
  );
}
