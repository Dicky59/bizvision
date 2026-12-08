import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import Script from "next/script";
import {
  Hanken_Grotesk,
  JetBrains_Mono,
  Schibsted_Grotesk,
  Source_Serif_4,
} from "next/font/google";
import { routing } from "@/i18n/routing";
import { organizationSchema } from "@/lib/schema";
import SiteAnalytics from "@/components/layout/SiteAnalytics";
import "../globals.css";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

// Scoped to the /ai-audit landing page only — see the `.ai-audit-theme`
// override in globals.css. Not applied anywhere else on the site.
const sourceSerifAudit = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif-audit",
  display: "swap",
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

// Pre-render every locale at build time (static rendering, next-intl).
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const isFi = locale === "fi";

  return {
    metadataBase: new URL("https://www.bizvision.fi"),
    title: "BizVision - AI Systems & Agentic Workflows | Helsinki",
    description:
      "AI and automation systems for your business processes, plus web, mobile, and UI/UX development — for businesses and public sector organisations.",
    openGraph: {
      siteName: "BizVision",
      locale: isFi ? "fi_FI" : "en_GB",
      alternateLocale: isFi ? "en_GB" : "fi_FI",
      type: "website",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "BizVision" }],
    },
    twitter: {
      card: "summary_large_image",
    },
    verification: {
      google: "UxDMAZTjNyiDCJUvPwLfQVM6Aiz8wgPuypSzRmrZml8",
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Must run before any next-intl API in this subtree so rendering stays static.
  setRequestLocale(locale);

  const [messages, t] = await Promise.all([
    getMessages(),
    getTranslations({ locale, namespace: "Layout" }),
  ]);

  return (
    <html
      lang={locale}
      className={`${schibsted.variable} ${hanken.variable} ${jetbrains.variable} ${sourceSerifAudit.variable}`}
    >
      <body className="font-body antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded focus:bg-ochre-deep focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-paper"
        >
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>
        {/* Fragment-free URLs: assessment tokens live in the fragment. */}
        <SiteAnalytics />
        {/* AI assistant, served by bizvision-agents. No data-lang: it would pin the
            language, while without it the widget follows <html lang>. */}
        <Script
          src="https://agents.bizvision.fi/widget.v1.js"
          data-tenant="bizvision"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
