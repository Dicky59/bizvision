import AuditForm from "@/components/ai-audit/AuditForm";
import { Button } from "@/components/ui/button";
import type { AuditContent } from "@/components/ai-audit/types";

export default function AuditRequestSection({
  content,
}: {
  content: AuditContent["request"];
}) {
  return (
    <section id="audit" className="bg-paper py-16 lg:py-24 border-b border-bone scroll-mt-8">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          <div>
            <h2
              className="font-display font-medium text-ink"
              style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)" }}
            >
              {content.heading}
            </h2>
            <p className="mt-4 text-taupe leading-relaxed max-w-sm">{content.intro}</p>
          </div>

          <div>
            {/* Primary path — opens the Cal.com popup (see CalEmbedScript). */}
            <Button
              type="button"
              className="w-full"
              data-cal-link="pekka-laine-v3eqe1/30min"
              data-cal-namespace="30min"
              data-cal-config='{"layout":"month_view","useSlotsViewOnSmallScreen":"true","theme":"light"}'
            >
              {content.bookCta}
            </Button>

            {/* Secondary path — demoted message form. */}
            <p className="mt-8 pt-6 border-t border-bone text-sm font-medium text-taupe">
              {content.formHeading}
            </p>
            <div className="mt-4">
              <AuditForm content={content.form} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
