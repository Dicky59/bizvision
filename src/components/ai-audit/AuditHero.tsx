import type { AuditContent } from "@/components/ai-audit/types";

export default function AuditHero({ content }: { content: AuditContent["hero"] }) {
  return (
    <header className="bg-paper border-b border-bone">
      <div className="mx-auto max-w-5xl px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-16 items-end">
          <div>
            <h1
              className="font-display font-medium text-ink leading-[1.14] max-w-2xl"
              style={{ fontSize: "clamp(1.875rem, 4.5vw, 2.875rem)" }}
            >
              {content.heading}
            </h1>
            <p className="mt-6 text-lg text-taupe leading-relaxed max-w-md">
              {content.intro}
            </p>
          </div>

          <div className="flex flex-col gap-3.5 border-t lg:border-t-0 lg:border-l border-bone pt-7 lg:pt-0 lg:pl-9 mt-2 lg:mt-0">
            <a
              href="#audit"
              className="inline-flex items-center justify-center rounded h-[52px] px-6 bg-ochre text-paper text-[15px] font-medium text-center transition-colors hover:bg-ochre-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep"
            >
              {content.ctaLabel}
            </a>
            <span className="text-[13px] text-taupe">{content.note}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
