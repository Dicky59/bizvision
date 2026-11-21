import NextLink from "next/link";
import { Link } from "@/i18n/navigation";
import { localizedPath } from "@/lib/seo";
import type { AuditContent } from "@/components/ai-audit/types";

export default function AuditNav({
  content,
  locale,
}: {
  content: AuditContent["nav"];
  locale: "fi" | "en";
}) {
  const other = locale === "fi" ? "en" : "fi";
  return (
    <nav className="border-b border-bone">
      <div className="mx-auto max-w-5xl px-6 lg:px-8 py-5 flex items-center justify-between gap-4">
        <Link href="/" className="font-body text-lg text-ink">
          Biz<span className="text-ochre-deep">Vision</span>
        </Link>
        <div className="flex items-center gap-5">
          {/* Plain next/link with the canonical URL: the i18n Link would emit
              /fi/ai-audit for the default locale, costing a redirect hop. */}
          <NextLink
            href={localizedPath(other, "/ai-audit")}
            hrefLang={other}
            lang={other}
            className="font-mono text-[12px] uppercase tracking-[0.08em] text-taupe transition-colors hover:text-ochre-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep rounded-sm"
          >
            {other}
          </NextLink>
          <a
            href="#audit"
            className="text-sm text-ink border-b border-ink pb-0.5 transition-colors hover:text-ochre-deep hover:border-ochre-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep rounded-sm"
          >
            {content.cta}
          </a>
        </div>
      </div>
    </nav>
  );
}
