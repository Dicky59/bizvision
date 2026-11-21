import type { AuditContent } from "@/components/ai-audit/types";

export default function AuditFaq({ content }: { content: AuditContent["faq"] }) {
  const items = content.items;

  return (
    <section className="bg-paper py-16 lg:py-24">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <h2 className="font-display font-medium text-ink text-2xl mb-8 lg:mb-10">
          {content.heading}
        </h2>

        <div className="flex flex-col">
          {items.map((item, i) => (
            <div
              key={item.question}
              className={`py-5 border-t border-bone ${i === items.length - 1 ? "border-b" : ""}`}
            >
              <h3 className="text-base font-semibold text-ink mb-2">{item.question}</h3>
              <p className="text-[14.5px] text-taupe leading-relaxed max-w-xl">{item.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
