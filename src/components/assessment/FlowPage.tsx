import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ASSESSMENT_LAUNCHED } from "@/lib/assessment/launch";
import { botHref } from "@/lib/assessment/paths";
import { splitSlugMeta } from "@/lib/seo";
import AssessmentFlow from "./AssessmentFlow";
import MockModeBanner from "./MockModeBanner";

export async function flowMetadata(locale: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Assessment.meta.flow" });
  // Indexable once launched; noindex before then (every submit answered "not available").
  return splitSlugMeta("assessment", locale, {
    title: t("title"),
    description: t("description"),
    index: ASSESSMENT_LAUNCHED,
  });
}

/** /kartoitus and /en/assessment (contract §4.1). */
export default async function FlowPage({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "Assessment.page" });

  return (
    <>
      <MockModeBanner locale={locale} />
      <section className="bg-hero-bg text-hero-text">
        <div className="mx-auto max-w-3xl px-6 lg:px-8 py-16 lg:py-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ochre-lite mb-6">{t("eyebrow")}</p>
          <h1
            className="font-display font-bold leading-[1.08] mb-6"
            style={{ fontSize: "clamp(2rem, 4.5vw, 3rem)" }}
          >
            {t("heading")}
          </h1>
          <p className="text-lg leading-relaxed text-hero-text/80 mb-6">{t("intro")}</p>
          <p className="text-sm leading-relaxed text-hero-text/70 mb-2">{t("automatedNote")}</p>
          <p className="text-sm leading-relaxed text-hero-text/70">
            {t.rich("botNote", {
              bot: (chunks) => (
                <a
                  href={botHref(locale)}
                  className="underline underline-offset-2 hover:text-hero-text rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-lite"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
        </div>
      </section>

      <section className="bg-paper">
        {/* Bottom padding keeps the last control clear of the fixed chat launcher. */}
        <div className="mx-auto max-w-3xl px-6 lg:px-8 pt-12 pb-28 lg:pt-16">
          <AssessmentFlow />
        </div>
      </section>
    </>
  );
}
