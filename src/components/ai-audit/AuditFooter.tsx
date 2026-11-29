import { Link } from "@/i18n/navigation";
import type { AuditContent } from "@/components/ai-audit/types";

export default function AuditFooter({
  content,
}: {
  content: AuditContent["footer"];
}) {
  return (
    // Extra bottom padding keeps the link clear of the fixed chat launcher.
    <footer className="pt-8 pb-24">
      <div className="mx-auto max-w-5xl px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 text-[13px] text-taupe">
        <span>{content.location}</span>
        <Link
          href="/"
          className="hover:text-ochre-deep transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep rounded-sm"
        >
          {content.link}
        </Link>
      </div>
    </footer>
  );
}
