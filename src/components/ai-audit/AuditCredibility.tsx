import CredibilityBlock from "@/components/shared/CredibilityBlock";
import type { AuditContent } from "@/components/ai-audit/types";

export default function AuditCredibility({
  content,
}: {
  content: AuditContent["credibility"];
}) {
  return (
    <section className="bg-surface py-16 lg:py-24 border-b border-bone">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ochre-deep">
          {content.eyebrow}
        </p>
        <CredibilityBlock text={content.text} />
      </div>
    </section>
  );
}
