import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { localizedMeta } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

const PATH = "/bot";
const CONTACT = "info@bizvision.fi";
const ROBOTS_SNIPPET = "User-agent: BizVisionBot\nDisallow: /";

// /bot (fi) and /en/bot: what BizVisionBot is (A6 contract §4.6, approved text).
// The crawler's user agent points at https://bizvision.fi/bot, so the Finnish
// page must answer there. Always indexed.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Bot.meta" });
  return localizedMeta(locale, PATH, { title: t("title"), description: t("description") });
}

export default async function BotPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Bot" });
  const what = t.raw("what") as string[];

  const h2 = "font-display text-xl font-semibold text-ink mt-12 mb-4";

  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-3xl px-6 lg:px-8 pt-14 pb-28 lg:pt-20">
        <h1
          className="font-display font-bold text-ink leading-tight mb-6"
          style={{ fontSize: "clamp(2rem, 4.5vw, 3rem)" }}
        >
          {t("heading")}
        </h1>
        <p className="text-lg leading-relaxed text-ink">{t("intro")}</p>

        <h2 className={h2}>{t("whatHeading")}</h2>
        <ul className="list-disc pl-6 flex flex-col gap-2 text-[16px] leading-relaxed text-ink marker:text-ochre-deep">
          {what.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2 className={h2}>{t("blockHeading")}</h2>
        <p className="text-[16px] text-ink mb-4">{t("blockIntro")}</p>
        <pre className="rounded border border-bone bg-surface px-5 py-4 font-mono text-[14px] text-ink overflow-x-auto mb-4">
          <code>{ROBOTS_SNIPPET}</code>
        </pre>
        <p className="text-[16px] text-ink">{t("blockAfter")}</p>

        <h2 className={h2}>{t("contactHeading")}</h2>
        <p className="text-[16px] text-ink">
          {t("contactLabel")}{" "}
          <a
            href={`mailto:${CONTACT}`}
            className="underline underline-offset-2 hover:text-ochre-deep rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep"
          >
            {CONTACT}
          </a>
        </p>
      </div>
    </section>
  );
}
