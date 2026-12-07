"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AssessmentApiError, getReportByToken } from "@/lib/assessment/api";
import { takeTokenFromFragment } from "@/lib/assessment/fragment";
import { assessmentHref } from "@/lib/assessment/paths";
import { clearStored, REPORT_KEY, writeStored } from "@/lib/assessment/storage";
import type { AssessmentView } from "@/lib/assessment/types";
import { cn } from "@/lib/utils";
import AssessmentSession from "./AssessmentSession";
import { RequestError } from "./Messages";
import { alertClass, focusRing } from "./ui";

type State =
  | { kind: "init" }
  | { kind: "missing" }
  | { kind: "session"; token: string; view: AssessmentView }
  | { kind: "expired" }
  | { kind: "unavailable" };

/**
 * /kartoitus/raportti#<token> (contract §4.2), in this order:
 * 1. token from the fragment → stored FIRST → fragment removed;
 * 2. no fragment → stored token (this is what makes F5 work);
 * 3. GET /report with the token; store the assessment_id from the answer;
 * 4. render by state; 5. 404 → expired text, stored token removed.
 * The token is never rendered, linked, logged or sent anywhere but the header.
 */
export default function ReportPage() {
  const t = useTranslations("Assessment");
  const locale = useLocale();
  const [state, setState] = useState<State>({ kind: "init" });

  useEffect(() => {
    const token = takeTokenFromFragment(REPORT_KEY);
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- result of reading browser-only state
      setState({ kind: "missing" });
      return;
    }
    const controller = new AbortController();
    getReportByToken(token, controller.signal)
      .then((view) => {
        writeStored(REPORT_KEY, { assessment_id: view.assessment_id, token });
        setState({ kind: "session", token, view });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof AssessmentApiError && err.code === "not_found") {
          clearStored(REPORT_KEY);
          setState({ kind: "expired" });
        } else {
          // 403 and anything else: "temporarily unavailable" (§5.1).
          setState({ kind: "unavailable" });
        }
      });
    return () => controller.abort();
  }, []);

  const flowLink = (
    <a
      href={assessmentHref("flow", locale)}
      className={cn(
        "inline-flex h-12 items-center justify-center rounded border border-bone px-6 text-base font-medium text-ink hover:bg-surface transition-colors",
        focusRing,
      )}
    >
      {t("restart")}
    </a>
  );

  switch (state.kind) {
    case "init":
      return (
        <p role="status" className="text-[15px] text-taupe min-h-[12rem]">
          {t("reportPage.loading")}
        </p>
      );
    case "missing":
      return (
        <p role="alert" className={alertClass}>
          {t("reportPage.missingToken")}
        </p>
      );
    case "expired":
      return (
        <div className="flex flex-col items-start gap-4">
          <p role="alert" className={alertClass}>
            {t("reportPage.expired")}
          </p>
          {flowLink}
        </div>
      );
    case "unavailable":
      return <RequestError code="unavailable" />;
    case "session":
      return (
        <AssessmentSession
          id={state.view.assessment_id}
          token={state.token}
          initialView={state.view}
          onExpired={() => {
            clearStored(REPORT_KEY);
            setState({ kind: "expired" });
          }}
          onForbidden={() => setState({ kind: "unavailable" })}
          restartAction={flowLink}
        />
      );
  }
}
