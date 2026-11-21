import type { AuditContent } from "@/components/ai-audit/types";

export default function PainPointList({
  content,
}: {
  content: AuditContent["painPoints"];
}) {
  const rows = content.rows;

  return (
    <section className="bg-paper py-16 lg:py-24 border-b border-bone">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <div className="max-w-lg mb-10 lg:mb-14">
          {content.eyebrow && (
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ochre-deep mb-3">
              {content.eyebrow}
            </p>
          )}
          <h2
            className="font-display font-medium text-ink"
            style={{ fontSize: "clamp(1.375rem, 2.5vw, 1.875rem)" }}
          >
            {content.heading}
          </h2>
          <p className="mt-3 text-taupe leading-relaxed">{content.intro}</p>
        </div>

        <div className="flex flex-col">
          {rows.map((pain, i) => (
            <div
              key={pain.title}
              className={`grid grid-cols-1 md:grid-cols-[220px_1fr] gap-2 md:gap-10 py-7 border-t border-bone ${
                i === rows.length - 1 ? "border-b" : ""
              }`}
            >
              <h3 className="font-display text-ink text-lg">{pain.title}</h3>
              <div>
                <p className="text-[15.5px] text-taupe leading-relaxed max-w-xl">{pain.body}</p>
                <span className="block mt-2.5 text-[13px] text-ochre-deep">{pain.who}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
