"use client";

import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { AssessmentApiError, createAssessment } from "@/lib/assessment/api";
import { formatSizeId } from "@/lib/assessment/format";
import { privacyHref } from "@/lib/assessment/paths";
import { FLOW_KEY, writeStored } from "@/lib/assessment/storage";
import {
  COMPANY_SIZE_IDS,
  INDUSTRY_IDS,
  PAIN_POINT_MAX,
  VISITOR_HAS_IDS,
  type ApiErrorCode,
  type CompanySizeId,
  type Created,
  type CreateBody,
  type IndustryId,
  type VisitorHasId,
} from "@/lib/assessment/types";
import Honeypot from "./Honeypot";
import { RequestError } from "./Messages";
import { checkboxClass, fieldErrorClass, inputClass, labelClass, linkClass } from "./ui";

type Field = "url" | "industry" | "company_size" | "pain_point" | "visitor_has";
type FieldError = "required" | "invalid" | "invalidUrl";

const URL_MAX = 2000;

export default function AssessmentForm({ onCreated }: { onCreated: (created: Created) => void }) {
  const t = useTranslations("Assessment");
  const locale = useLocale();
  const language = locale === "en" ? "en" : "fi";

  const [url, setUrl] = useState("");
  const [industry, setIndustry] = useState<IndustryId | "">("");
  const [size, setSize] = useState<CompanySizeId | "">("");
  const [visitorHas, setVisitorHas] = useState<VisitorHasId[]>([]);
  const [pain, setPain] = useState("");
  const [fax, setFax] = useState("");

  const [errors, setErrors] = useState<Partial<Record<Field, FieldError>>>({});
  const [requestError, setRequestError] = useState<ApiErrorCode | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  function focusFirstInvalid(fields: Partial<Record<Field, FieldError>>) {
    const order: Field[] = ["url", "industry", "company_size", "visitor_has", "pain_point"];
    const first = order.find((f) => fields[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
  }

  function validate(): Partial<Record<Field, FieldError>> {
    const e: Partial<Record<Field, FieldError>> = {};
    if (!url.trim()) e.url = "required";
    if (!industry) e.industry = "required";
    if (!size) e.company_size = "required";
    return e;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (inFlight.current) return;

    const fieldErrors = validate();
    setErrors(fieldErrors);
    setRequestError(null);
    if (Object.keys(fieldErrors).length > 0) {
      focusFirstInvalid(fieldErrors);
      return;
    }

    const trimmedPain = pain.trim();
    const body: CreateBody = {
      url: url.trim(),
      industry: industry as IndustryId,
      company_size: size as CompanySizeId,
      pain_point: trimmedPain ? trimmedPain : null,
      visitor_has: VISITOR_HAS_IDS.filter((id) => visitorHas.includes(id)),
      language,
      fax,
    };

    inFlight.current = true;
    setSubmitting(true);
    try {
      const created = await createAssessment(body);
      writeStored(FLOW_KEY, { assessment_id: created.assessment_id, token: created.token });
      onCreated(created);
    } catch (err) {
      const e = err instanceof AssessmentApiError ? err : null;
      if (e?.code === "invalid_url") {
        const next = { url: "invalidUrl" as const };
        setErrors(next);
        focusFirstInvalid(next);
      } else if (e?.code === "invalid_request") {
        const known: Field[] = ["url", "industry", "company_size", "pain_point", "visitor_has"];
        const next: Partial<Record<Field, FieldError>> = {};
        for (const f of e.fields) if ((known as string[]).includes(f)) next[f as Field] = "invalid";
        if (Object.keys(next).length === 0) setRequestError("unavailable");
        setErrors(next);
        focusFirstInvalid(next);
      } else {
        setRequestError(e?.code ?? "unavailable");
      }
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  function errorText(f: Field): string | null {
    const e = errors[f];
    if (!e) return null;
    if (e === "invalidUrl") return t("errors.invalidUrl");
    return t(`fieldErrors.${e}`);
  }

  function describedBy(...ids: (string | false | null | undefined)[]) {
    const v = ids.filter(Boolean).join(" ");
    return v || undefined;
  }

  const urlErr = errorText("url");
  const industryErr = errorText("industry");
  const sizeErr = errorText("company_size");
  const painErr = errorText("pain_point");
  const visitorErr = errorText("visitor_has");

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-6" aria-busy={submitting}>
      {requestError && <RequestError code={requestError} />}

      <Honeypot id="as-fax" value={fax} onChange={setFax} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="as-url" className={labelClass}>
          {t("form.urlLabel")}
        </label>
        <input
          id="as-url"
          data-field="url"
          type="text"
          inputMode="url"
          name="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={URL_MAX}
          required
          aria-required="true"
          aria-invalid={urlErr ? "true" : undefined}
          aria-describedby={describedBy(urlErr && "as-url-error")}
          placeholder={t("form.urlPlaceholder")}
          className={inputClass(!!urlErr, "h-11 px-3.5")}
        />
        {urlErr && (
          <p id="as-url-error" className={fieldErrorClass}>
            {urlErr}
          </p>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="as-industry" className={labelClass}>
            {t("form.industryLabel")}
          </label>
          <select
            id="as-industry"
            data-field="industry"
            name="industry"
            value={industry}
            onChange={(e) => setIndustry(e.target.value as IndustryId | "")}
            required
            aria-required="true"
            aria-invalid={industryErr ? "true" : undefined}
            aria-describedby={describedBy(industryErr && "as-industry-error")}
            className={inputClass(!!industryErr, "h-11 px-3")}
          >
            <option value="">{t("form.industryPlaceholder")}</option>
            {INDUSTRY_IDS.map((id) => (
              <option key={id} value={id}>
                {t(`form.industries.${id}`)}
              </option>
            ))}
          </select>
          {industryErr && (
            <p id="as-industry-error" className={fieldErrorClass}>
              {industryErr}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="as-size" className={labelClass}>
            {t("form.sizeLabel")}
          </label>
          <select
            id="as-size"
            data-field="company_size"
            name="company_size"
            value={size}
            onChange={(e) => setSize(e.target.value as CompanySizeId | "")}
            required
            aria-required="true"
            aria-invalid={sizeErr ? "true" : undefined}
            aria-describedby={describedBy(sizeErr && "as-size-error")}
            className={inputClass(!!sizeErr, "h-11 px-3")}
          >
            <option value="">{t("form.sizePlaceholder")}</option>
            {COMPANY_SIZE_IDS.map((id) => (
              <option key={id} value={id}>
                {t("form.sizeOption", { size: formatSizeId(id) })}
              </option>
            ))}
          </select>
          {sizeErr && (
            <p id="as-size-error" className={fieldErrorClass}>
              {sizeErr}
            </p>
          )}
        </div>
      </div>

      <fieldset
        className="flex flex-col gap-2"
        aria-describedby={describedBy("as-visitor-hint", visitorErr && "as-visitor-error")}
      >
        <legend className="text-[13px] text-taupe mb-1">{t("form.visitorHasQuestion")}</legend>
        <p id="as-visitor-hint" className="text-xs text-taupe -mt-1 mb-1">
          {t("form.visitorHasHint")}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {VISITOR_HAS_IDS.map((id, i) => (
            <label key={id} className="flex items-start gap-2.5 text-[15px] text-ink">
              <input
                type="checkbox"
                name="visitor_has"
                value={id}
                data-field={i === 0 ? "visitor_has" : undefined}
                checked={visitorHas.includes(id)}
                onChange={(e) =>
                  setVisitorHas((prev) => (e.target.checked ? [...prev, id] : prev.filter((v) => v !== id)))
                }
                className={checkboxClass}
              />
              <span>{t(`form.visitorHas.${id}`)}</span>
            </label>
          ))}
        </div>
        {visitorErr && (
          <p id="as-visitor-error" className={fieldErrorClass}>
            {visitorErr}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="as-pain" className={labelClass}>
          {t("form.painLabel")}
        </label>
        <textarea
          id="as-pain"
          data-field="pain_point"
          name="pain_point"
          value={pain}
          onChange={(e) => setPain(e.target.value.slice(0, PAIN_POINT_MAX))}
          maxLength={PAIN_POINT_MAX}
          rows={4}
          aria-invalid={painErr ? "true" : undefined}
          aria-describedby={describedBy("as-pain-count", painErr && "as-pain-error")}
          className={inputClass(!!painErr, "px-3.5 py-2.5 resize-y")}
        />
        <p id="as-pain-count" className="text-xs text-taupe text-right tabular-nums">
          {t("form.painCounter", { count: pain.length, max: PAIN_POINT_MAX })}
        </p>
        {painErr && (
          <p id="as-pain-error" className={fieldErrorClass}>
            {painErr}
          </p>
        )}
      </div>

      <div>
        <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? t("form.submitting") : t("form.submit")}
        </Button>
        <p className="mt-3 text-xs text-taupe">
          {t.rich("form.privacyNote", {
            privacy: (chunks) => (
              <a href={privacyHref(locale)} className={linkClass}>
                {chunks}
              </a>
            ),
          })}
        </p>
      </div>
    </form>
  );
}
