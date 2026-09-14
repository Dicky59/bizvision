import Link from "next/link";
import type { AuditContent } from "@/app/ai-audit/content";

export default function AuditNav({ content }: { content: AuditContent["nav"] }) {
  return (
    <nav className="border-b border-bone">
      <div className="mx-auto max-w-5xl px-6 lg:px-8 py-5 flex items-center justify-between gap-4">
        <Link href="/" className="font-body text-lg text-ink">
          Biz<span className="text-ochre-deep">Vision</span>
        </Link>
        <div className="flex items-center gap-5">
          <Link
            href={content.langToggle.href}
            className="font-mono text-[12px] uppercase tracking-[0.08em] text-taupe transition-colors hover:text-ochre-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep rounded-sm"
          >
            {content.langToggle.label}
          </Link>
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
