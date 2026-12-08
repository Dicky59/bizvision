import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { splitSlugMeta } from "@/lib/seo";
import MockModeBanner from "./MockModeBanner";
import { eyebrowClass } from "./ui";

/** Report and unsubscribe pages: noindex, never in the sitemap (contract §4). */
export async function tokenPageMetadata(
  locale: string,
  page: "report" | "unsubscribe",
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `Assessment.meta.${page}` });
  return splitSlugMeta(page === "report" ? "assessmentReport" : "assessmentUnsubscribe", locale, {
    title: t("title"),
    description: t("description"),
    index: false,
  });
}

export default async function TokenPageShell({
  locale,
  heading,
  children,
}: {
  locale: string;
  heading: "reportPage" | "unsubscribe";
  children: ReactNode;
}) {
  const t = await getTranslations({ locale, namespace: "Assessment" });
  return (
    <>
      <MockModeBanner locale={locale} />
      <section className="bg-paper">
        {/* Bottom padding keeps the last control clear of the fixed chat launcher. */}
        <div className="mx-auto max-w-3xl px-6 lg:px-8 pt-14 pb-28 lg:pt-20">
          <p className={`${eyebrowClass} mb-4`}>{t("page.eyebrow")}</p>
          <h1 className="font-display font-bold text-ink leading-tight mb-10" style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)" }}>
            {t(`${heading}.heading`)}
          </h1>
          {children}
        </div>
      </section>
    </>
  );
}
