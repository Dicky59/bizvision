"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { privacyPath } from "@/lib/seo";
import type { AuditFormContent } from "@/components/ai-audit/types";

type FormState = "idle" | "submitting" | "success" | "error";

interface FieldErrors {
  name?: string;
  email?: string;
  company?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildPayload(values: {
  name: string;
  email: string;
  company: string;
  painPoint: string;
  website: string;
}) {
  const trimmedCompany = values.company.trim();
  const trimmedPain = values.painPoint.trim();

  const prefixedName = trimmedCompany
    ? `[AI Audit] ${trimmedCompany} — ${values.name.trim()}`
    : `[AI Audit] ${values.name.trim()}`;

  const message = [
    `Company: ${trimmedCompany}`,
    trimmedPain ? `What's eating their time: ${trimmedPain}` : null,
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    name: prefixedName,
    email: values.email.trim(),
    message,
    website: values.website,
  };
}

// privacyNote carries a <link>…</link> span that becomes the privacy-notice link.
function renderPrivacyNote(note: string, href: string) {
  const match = note.match(/^([\s\S]*)<link>([\s\S]*)<\/link>([\s\S]*)$/);
  if (!match) return note;
  const [, before, label, after] = match;
  return (
    <>
      {before}
      <Link
        href={href}
        className="underline underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep rounded-sm"
      >
        {label}
      </Link>
      {after}
    </>
  );
}

export default function AuditForm({ content }: { content: AuditFormContent }) {
  const locale = useLocale();
  const [values, setValues] = useState({
    name: "",
    email: "",
    company: "",
    painPoint: "",
    website: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formState, setFormState] = useState<FormState>("idle");
  const [serverError, setServerError] = useState<string | null>(null);

  function validate(): FieldErrors {
    const e: FieldErrors = {};
    if (!values.name.trim()) e.name = content.requiredError;
    if (!values.email.trim()) {
      e.email = content.requiredError;
    } else if (!EMAIL_RE.test(values.email.trim())) {
      e.email = content.emailError;
    }
    if (!values.company.trim()) e.company = content.requiredError;
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setFormState("submitting");
    setServerError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(values)),
      });

      if (res.ok) {
        setFormState("success");
        setValues({ name: "", email: "", company: "", painPoint: "", website: "" });
      } else if (res.status === 429) {
        setServerError(content.rateLimitError);
        setFormState("error");
      } else {
        setServerError(content.genericError);
        setFormState("error");
      }
    } catch {
      setServerError(content.genericError);
      setFormState("error");
    }
  }

  function handleChange(field: keyof typeof values) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      if (field in errors && errors[field as keyof FieldErrors]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };
  }

  if (formState === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded border border-bone bg-paper p-6 text-sm text-ink"
      >
        <p className="font-display font-semibold text-base mb-1">{content.successHeading}</p>
        <p className="text-taupe">{content.successBody}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {serverError}
      </div>

      {serverError && (
        <p role="alert" className="text-sm text-red-600 rounded border border-red-200 bg-red-50 px-4 py-3">
          {serverError}
        </p>
      )}

      {/* Honeypot — same field name/technique the contact form's route expects */}
      <div aria-hidden="true" className="absolute left-[-9999px] top-[-9999px] overflow-hidden">
        <label htmlFor="af-website">Website</label>
        <input
          id="af-website"
          type="text"
          name="website"
          value={values.website}
          onChange={handleChange("website")}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="af-name" className="text-[13px] text-taupe">
          {content.nameLabel}
        </label>
        <input
          id="af-name"
          type="text"
          name="name"
          value={values.name}
          onChange={handleChange("name")}
          autoComplete="name"
          required
          aria-required="true"
          aria-invalid={errors.name ? "true" : undefined}
          aria-describedby={errors.name ? "af-name-error" : undefined}
          disabled={formState === "submitting"}
          placeholder={content.namePlaceholder}
          className={cn(
            "w-full h-11 px-3.5 rounded border bg-paper text-ink text-[15px] placeholder:text-taupe/70",
            "transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep",
            "disabled:opacity-50",
            errors.name ? "border-red-400" : "border-bone"
          )}
        />
        {errors.name && (
          <p id="af-name-error" role="alert" className="text-xs text-red-600">
            {errors.name}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="af-email" className="text-[13px] text-taupe">
          {content.emailLabel}
        </label>
        <input
          id="af-email"
          type="email"
          name="email"
          value={values.email}
          onChange={handleChange("email")}
          autoComplete="email"
          required
          aria-required="true"
          aria-invalid={errors.email ? "true" : undefined}
          aria-describedby={errors.email ? "af-email-error" : undefined}
          disabled={formState === "submitting"}
          placeholder={content.emailPlaceholder}
          className={cn(
            "w-full h-11 px-3.5 rounded border bg-paper text-ink text-[15px] placeholder:text-taupe/70",
            "transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep",
            "disabled:opacity-50",
            errors.email ? "border-red-400" : "border-bone"
          )}
        />
        {errors.email && (
          <p id="af-email-error" role="alert" className="text-xs text-red-600">
            {errors.email}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="af-company" className="text-[13px] text-taupe">
          {content.companyLabel}
        </label>
        <input
          id="af-company"
          type="text"
          name="company"
          value={values.company}
          onChange={handleChange("company")}
          autoComplete="organization"
          required
          aria-required="true"
          aria-invalid={errors.company ? "true" : undefined}
          aria-describedby={errors.company ? "af-company-error" : undefined}
          disabled={formState === "submitting"}
          placeholder={content.companyPlaceholder}
          className={cn(
            "w-full h-11 px-3.5 rounded border bg-paper text-ink text-[15px] placeholder:text-taupe/70",
            "transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep",
            "disabled:opacity-50",
            errors.company ? "border-red-400" : "border-bone"
          )}
        />
        {errors.company && (
          <p id="af-company-error" role="alert" className="text-xs text-red-600">
            {errors.company}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="af-pain" className="text-[13px] text-taupe">
          {content.painLabel}
        </label>
        <textarea
          id="af-pain"
          name="painPoint"
          value={values.painPoint}
          onChange={handleChange("painPoint")}
          rows={4}
          disabled={formState === "submitting"}
          placeholder={content.painPlaceholder}
          className={cn(
            "w-full px-3.5 py-2.5 rounded border border-bone bg-paper text-ink text-[15px] placeholder:text-taupe/70 resize-y",
            "transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep",
            "disabled:opacity-50"
          )}
        />
      </div>

      <div>
        <Button type="submit" disabled={formState === "submitting"} className="w-full sm:w-auto">
          {formState === "submitting" ? content.submitting : content.submit}
        </Button>

        <p className="mt-3 text-xs text-taupe">{renderPrivacyNote(content.privacyNote, privacyPath(locale))}</p>
      </div>
    </form>
  );
}
