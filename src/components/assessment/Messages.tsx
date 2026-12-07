"use client";

import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { ApiErrorCode, FailureCode } from "@/lib/assessment/types";
import { auditHref } from "@/lib/assessment/paths";
import { alertClass, linkClass } from "./ui";

/** `<audit>…</audit>` in a message → the localized /ai-audit link. */
export function useAuditLink() {
  const locale = useLocale();
  const href = auditHref(locale);
  return function AuditLink(chunks: ReactNode) {
    return (
      <a href={href} className={linkClass}>
        {chunks}
      </a>
    );
  };
}

/** The §5.1 visitor message for a request error. Raw codes are never shown. */
export function RequestError({ code }: { code: ApiErrorCode }) {
  const t = useTranslations("Assessment.errors");
  const audit = useAuditLink();
  let text: ReactNode;
  switch (code) {
    case "forbidden":
      text = t.rich("forbidden", { audit });
      break;
    case "invalid_url":
      text = t("invalidUrl");
      break;
    case "rate_limited":
      text = t("rateLimited");
      break;
    case "daily_cap":
      text = t.rich("dailyCap", { audit });
      break;
    default:
      text = t("unavailable");
  }
  return (
    <p role="alert" className={alertClass}>
      {text}
    </p>
  );
}

/** "failed" result: the §5.1 text for the error code, plus the audit offer. */
export function FailedNotice({ code }: { code: FailureCode | null }) {
  const t = useTranslations("Assessment.errors");
  const audit = useAuditLink();
  const known: FailureCode[] = ["unreachable", "blocked", "robots_disallowed", "internal"];
  const key = code && known.includes(code) ? code : "internal";
  return (
    <div className="flex flex-col gap-3">
      <p role="alert" className={alertClass}>
        {t(`failed.${key}`)}
      </p>
      <p className="text-sm text-ink">{t.rich("auditOffer", { audit })}</p>
    </div>
  );
}

/** Plain-text API string: React text only, line breaks kept, in the report's language. */
export function ApiText({
  as: Tag = "p",
  lang,
  className,
  children,
}: {
  as?: "p" | "span" | "h2" | "h3" | "h4" | "li";
  lang?: string;
  className?: string;
  children: string;
}) {
  return (
    <Tag lang={lang} className={["whitespace-pre-line", className].filter(Boolean).join(" ")}>
      {children}
    </Tag>
  );
}
