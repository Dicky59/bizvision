import AuditNav from "@/components/ai-audit/AuditNav";
import AuditHero from "@/components/ai-audit/AuditHero";
import PainPointList from "@/components/ai-audit/PainPointList";
import AuditCredibility from "@/components/ai-audit/AuditCredibility";
import AuditRequestSection from "@/components/ai-audit/AuditRequestSection";
import AuditFaq from "@/components/ai-audit/AuditFaq";
import AuditFooter from "@/components/ai-audit/AuditFooter";
import CalEmbedScript from "@/components/ai-audit/CalEmbedScript";
import HtmlLangSetter from "@/components/ai-audit/HtmlLangSetter";
import NumberedStepper from "@/components/shared/NumberedStepper";
import CalloutBand from "@/components/shared/CalloutBand";
import type { AuditContent } from "@/app/ai-audit/content";

/**
 * The full /ai-audit section tree. Both routes (/ai-audit → Finnish,
 * /ai-audit/en → English) render this, passing the matching content object.
 */
export default function AuditPageShell({
  content,
  lang,
}: {
  content: AuditContent;
  lang: "fi" | "en";
}) {
  return (
    <div className="ai-audit-theme bg-paper text-ink">
      <HtmlLangSetter lang={lang} />
      <CalEmbedScript />
      <AuditNav content={content.nav} />
      <AuditHero content={content.hero} />
      <PainPointList content={content.painPoints} />
      <NumberedStepper
        eyebrow={content.process.eyebrow}
        heading={content.process.heading}
        steps={content.process.steps}
      />
      {/* CalloutBand hardcodes bg-surface with no override prop — scoped to
          restore this page's paper/surface alternation without touching the
          shared component or any other page that uses it (see globals.css). */}
      <div className="ai-audit-who-bg">
        <CalloutBand
          eyebrow={content.whoItsFor.eyebrow}
          heading={content.whoItsFor.heading}
          bullets={content.whoItsFor.bullets}
        />
      </div>
      <AuditCredibility content={content.credibility} />
      <AuditRequestSection content={content.request} />
      <AuditFaq content={content.faq} />
      <AuditFooter content={content.footer} />
    </div>
  );
}
