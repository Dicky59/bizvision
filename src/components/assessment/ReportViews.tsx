"use client";

import { useLocale, useTranslations } from "next-intl";
import { formatHoursRange, isSafeAuditUrl } from "@/lib/assessment/format";
import type { NextStep, NotEnoughInformation, Opportunity, Preview, Report } from "@/lib/assessment/types";
import { cn } from "@/lib/utils";
import { ApiText, useAuditLink } from "./Messages";
import { eyebrowClass, focusRing } from "./ui";

// Every string from the API is rendered as React text (ApiText): no HTML, no
// Markdown (contract §5.2). The report's own language can differ from the page
// locale: the container carries lang={report language}, and page chrome inside
// it carries the page locale.

function useChromeLang(reportLang: string) {
  const locale = useLocale();
  return reportLang !== locale ? locale : undefined;
}

function OpportunityItem({ o, reportLang, headingLevel = "h4" }: { o: Opportunity; reportLang: string; headingLevel?: "h3" | "h4" }) {
  const t = useTranslations("Assessment.report");
  const locale = useLocale();
  const chrome = useChromeLang(reportLang);
  return (
    <article className="rounded border border-bone bg-surface p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <ApiText as={headingLevel} className="font-display text-lg font-semibold text-ink">
          {o.process_name}
        </ApiText>
        <p lang={chrome} className="font-mono text-[12px] text-ochre-deep whitespace-nowrap">
          <span className="sr-only">{t("hoursLabel")}: </span>
          {t("hours", { range: formatHoursRange(o.hours_per_week_min, o.hours_per_week_max, locale) })}
        </p>
      </div>
      <dl className="grid gap-3 text-[15px]">
        <div>
          <dt lang={chrome} className="text-[13px] text-taupe">{t("whyLabel")}</dt>
          <dd><ApiText>{o.why_time_consuming}</ApiText></dd>
        </div>
        <div>
          <dt lang={chrome} className="text-[13px] text-taupe">{t("howLabel")}</dt>
          <dd><ApiText>{o.how_ai_helps}</ApiText></dd>
        </div>
        <div>
          <dt lang={chrome} className="text-[13px] text-taupe">{t("packageLabel")}</dt>
          <dd><ApiText className="font-medium" >{o.package_name}</ApiText></dd>
        </div>
        {o.builds_on_existing.trim() !== "" && (
          <div>
            <dt lang={chrome} className="text-[13px] text-taupe">{t("buildsOnLabel")}</dt>
            <dd><ApiText>{o.builds_on_existing}</ApiText></dd>
          </div>
        )}
      </dl>
    </article>
  );
}

export function NextStepBlock({ step, reportLang }: { step: NextStep; reportLang: string }) {
  const t = useTranslations("Assessment");
  const audit = useAuditLink();
  const chrome = useChromeLang(reportLang);
  const safe = isSafeAuditUrl(step.audit_url);
  return (
    <div className="flex flex-col items-start gap-4">
      <ApiText className="text-[15px] text-ink">{step.text}</ApiText>
      {safe ? (
        <a
          href={step.audit_url}
          lang={chrome}
          className={cn(
            "inline-flex h-12 items-center justify-center rounded px-6 text-base font-medium",
            "bg-ochre text-hero-text hover:bg-ochre-deep transition-colors",
            focusRing,
          )}
        >
          {t("report.nextStepButton")}
        </a>
      ) : (
        // No usable link from the API: still offer the free AI audit (§5.1).
        <p lang={chrome} className="text-sm text-ink">{t.rich("errors.auditOffer", { audit })}</p>
      )}
    </div>
  );
}

export function ReportView({ report, headingId }: { report: Report; headingId: string }) {
  const t = useTranslations("Assessment.report");
  const chrome = useChromeLang(report.language);
  const sectionHeading = "font-display text-xl font-semibold text-ink";
  return (
    <article lang={report.language} aria-labelledby={headingId} className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <p lang={chrome} className={eyebrowClass}>{t("eyebrow")}</p>
        <h2 id={headingId} tabIndex={-1} className="font-display text-3xl font-bold leading-tight text-ink outline-none whitespace-pre-line">
          {report.title}
        </h2>
      </header>

      <section className="flex flex-col gap-3">
        <h3 lang={chrome} className={sectionHeading}>{t("companyInBrief")}</h3>
        <ApiText className="text-[15px] text-ink">{report.company_summary}</ApiText>
      </section>

      <section className="flex flex-col gap-4">
        <h3 lang={chrome} className={sectionHeading}>{t("opportunities")}</h3>
        <ul className="flex flex-col gap-4">
          {report.opportunities.map((o, i) => (
            <li key={i}>
              <OpportunityItem o={o} reportLang={report.language} />
            </li>
          ))}
        </ul>
      </section>

      {report.pain_point_note.trim() !== "" && (
        <section className="flex flex-col gap-3" data-testid="pain-point-note">
          <h3 lang={chrome} className={sectionHeading}>{t("painPointNote")}</h3>
          <ApiText className="text-[15px] text-ink">{report.pain_point_note}</ApiText>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h3 lang={chrome} className={sectionHeading}>{t("whereToStart")}</h3>
        <ApiText className="text-[15px] font-semibold text-ink">{report.where_to_start.process_name}</ApiText>
        <ApiText className="text-[15px] text-ink">{report.where_to_start.reason}</ApiText>
      </section>

      <section className="flex flex-col gap-3">
        <h3 lang={chrome} className={sectionHeading}>{t("nextStep")}</h3>
        <NextStepBlock step={report.next_step} reportLang={report.language} />
      </section>

      <ApiText className="text-sm text-taupe border-t border-bone pt-6">{report.honest_note}</ApiText>
    </article>
  );
}

export function PreviewView({ preview, reportLang, headingId }: { preview: Preview; reportLang: string; headingId: string }) {
  const t = useTranslations("Assessment");
  const chrome = useChromeLang(reportLang);
  return (
    <article lang={reportLang} aria-labelledby={headingId} className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p lang={chrome} className={eyebrowClass}>{t("preview.eyebrow")}</p>
        <h2 id={headingId} tabIndex={-1} className="font-display text-3xl font-bold leading-tight text-ink outline-none whitespace-pre-line">
          {preview.title}
        </h2>
      </header>

      <section className="flex flex-col gap-3">
        <h3 lang={chrome} className="font-display text-xl font-semibold text-ink">{t("report.companyInBrief")}</h3>
        <ApiText className="text-[15px] text-ink">{preview.company_summary}</ApiText>
      </section>

      <section className="flex flex-col gap-4">
        <h3 lang={chrome} className="font-display text-xl font-semibold text-ink">{t("report.opportunities")}</h3>
        <OpportunityItem o={preview.first_opportunity} reportLang={reportLang} />
        {preview.other_titles.length > 0 && (
          <div className="flex flex-col gap-3">
            <ul className="flex flex-col gap-2" data-testid="locked-titles">
              {preview.other_titles.map((title, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 rounded border border-dashed border-bone px-5 py-4 text-[15px] text-taupe"
                >
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 fill-none stroke-current" strokeWidth="1.5">
                    <rect x="3" y="7" width="10" height="7" rx="1" />
                    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
                  </svg>
                  <ApiText as="span">{title}</ApiText>
                  <span lang={chrome} className="sr-only">({t("preview.locked")})</span>
                </li>
              ))}
            </ul>
            <p lang={chrome} className="text-sm text-taupe">{t("preview.lockedHint")}</p>
          </div>
        )}
      </section>
    </article>
  );
}

export function InsufficientView({ data, headingId }: { data: NotEnoughInformation; headingId: string }) {
  const t = useTranslations("Assessment");
  const chrome = useChromeLang(data.language);
  return (
    <article lang={data.language} aria-labelledby={headingId} className="flex flex-col gap-6">
      <h2 id={headingId} lang={chrome} tabIndex={-1} className="font-display text-2xl font-bold text-ink outline-none">
        {t("insufficient.heading")}
      </h2>
      <ApiText className="text-[15px] text-ink">{data.message}</ApiText>
      <NextStepBlock step={data.next_step} reportLang={data.language} />
    </article>
  );
}
