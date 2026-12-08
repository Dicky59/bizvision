"use client";

import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { AssessmentApiError, unlockAssessment } from "@/lib/assessment/api";
import { privacyHref } from "@/lib/assessment/paths";
import type { ApiErrorCode, AssessmentView } from "@/lib/assessment/types";
import Honeypot from "./Honeypot";
import { RequestError } from "./Messages";
import { checkboxClass, fieldErrorClass, inputClass, labelClass, linkClass } from "./ui";

type Field = "name" | "email" | "contact_consent";
type FieldError = "required" | "email" | "consent" | "invalid";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The unlock form (contract §4.3). The required consent maps to
 * contact_consent, the optional one to reminder_consent (unchecked by default).
 * The submit button stays enabled; the required box is validated here and by
 * the API (422, fields: ["contact_consent"]).
 */
export default function UnlockForm({
  id,
  token,
  onUnlocked,
  onNotReady,
  onExpired,
}: {
  id: string;
  token: string;
  onUnlocked: (view: AssessmentView) => void;
  onNotReady: () => void;
  onExpired: () => void;
}) {
  const t = useTranslations("Assessment");
  const locale = useLocale();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contactConsent, setContactConsent] = useState(false);
  const [reminderConsent, setReminderConsent] = useState(false);
  const [fax, setFax] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, FieldError>>>({});
  const [requestError, setRequestError] = useState<ApiErrorCode | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  function focusFirst(e: Partial<Record<Field, FieldError>>) {
    const first = (["name", "email", "contact_consent"] as Field[]).find((f) => e[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
  }

  function validate() {
    const e: Partial<Record<Field, FieldError>> = {};
    if (!name.trim()) e.name = "required";
    if (!email.trim()) e.email = "required";
    else if (!EMAIL_RE.test(email.trim())) e.email = "email";
    if (!contactConsent) e.contact_consent = "consent";
    return e;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (inFlight.current) return;
    const e = validate();
    setErrors(e);
    setRequestError(null);
    if (Object.keys(e).length > 0) {
      focusFirst(e);
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    try {
      const view = await unlockAssessment(id, token, {
        name: name.trim(),
        email: email.trim(),
        contact_consent: contactConsent,
        reminder_consent: reminderConsent,
        fax,
      });
      onUnlocked(view);
    } catch (err) {
      const apiErr = err instanceof AssessmentApiError ? err : null;
      if (apiErr?.code === "not_ready") {
        onNotReady();
      } else if (apiErr?.code === "not_found") {
        onExpired();
      } else if (apiErr?.code === "invalid_request") {
        const next: Partial<Record<Field, FieldError>> = {};
        for (const f of apiErr.fields) {
          if (f === "contact_consent") next.contact_consent = "consent";
          else if (f === "email") next.email = "email";
          else if (f === "name") next.name = "invalid";
        }
        if (Object.keys(next).length === 0) setRequestError("unavailable");
        setErrors(next);
        focusFirst(next);
      } else if (apiErr?.code === "rate_limited") {
        setRequestError("rate_limited");
      } else {
        // 403 and everything else: "temporarily unavailable".
        setRequestError("unavailable");
      }
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  const err = (f: Field) => (errors[f] ? t(`fieldErrors.${errors[f]}`) : null);
  const nameErr = err("name");
  const emailErr = err("email");
  const consentErr = err("contact_consent");

  return (
    <section aria-labelledby="as-unlock-heading" className="rounded border border-bone bg-surface p-5 sm:p-8">
      <h2 id="as-unlock-heading" className="font-display text-2xl font-bold text-ink mb-2">
        {t("unlock.heading")}
      </h2>
      <p className="text-[15px] text-taupe mb-6">{t("unlock.intro")}</p>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5" aria-busy={submitting}>
        {requestError && <RequestError code={requestError} />}

        <Honeypot id="as-unlock-fax" value={fax} onChange={setFax} />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="as-name" className={labelClass}>
            {t("unlock.nameLabel")}
          </label>
          <input
            id="as-name"
            data-field="name"
            type="text"
            name="name"
            autoComplete="name"
            maxLength={200}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            aria-required="true"
            aria-invalid={nameErr ? "true" : undefined}
            aria-describedby={nameErr ? "as-name-error" : undefined}
            className={inputClass(!!nameErr, "h-11 px-3.5")}
          />
          {nameErr && (
            <p id="as-name-error" className={fieldErrorClass}>
              {nameErr}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="as-email" className={labelClass}>
            {t("unlock.emailLabel")}
          </label>
          <input
            id="as-email"
            data-field="email"
            type="email"
            name="email"
            autoComplete="email"
            maxLength={320}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            aria-required="true"
            aria-invalid={emailErr ? "true" : undefined}
            aria-describedby={emailErr ? "as-email-error" : undefined}
            className={inputClass(!!emailErr, "h-11 px-3.5")}
          />
          {emailErr && (
            <p id="as-email-error" className={fieldErrorClass}>
              {emailErr}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="flex items-start gap-2.5 text-[15px] text-ink">
            <input
              type="checkbox"
              name="contact_consent"
              data-field="contact_consent"
              checked={contactConsent}
              onChange={(e) => setContactConsent(e.target.checked)}
              required
              aria-required="true"
              aria-invalid={consentErr ? "true" : undefined}
              aria-describedby={["as-privacy-line", consentErr && "as-consent-error"].filter(Boolean).join(" ")}
              className={checkboxClass}
            />
            <span>{t("unlock.contactConsent")}</span>
          </label>
          <p id="as-privacy-line" className="pl-[26px] text-sm text-taupe">
            {t.rich("unlock.privacyLine", {
              privacy: (chunks) => (
                <a href={privacyHref(locale)} className={linkClass}>
                  {chunks}
                </a>
              ),
            })}
          </p>
          {consentErr && (
            <p id="as-consent-error" className={`${fieldErrorClass} pl-[26px]`}>
              {consentErr}
            </p>
          )}
        </div>

        <label className="flex items-start gap-2.5 text-[15px] text-ink">
          <input
            type="checkbox"
            name="reminder_consent"
            checked={reminderConsent}
            onChange={(e) => setReminderConsent(e.target.checked)}
            className={checkboxClass}
          />
          <span>{t("unlock.reminderConsent")}</span>
        </label>

        <div>
          {/* Stays enabled except while the request is in flight (double-submit guard). */}
          <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
            {submitting ? t("unlock.submitting") : t("unlock.submit")}
          </Button>
        </div>
      </form>
    </section>
  );
}
