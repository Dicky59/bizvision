"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { isInProgress, type AssessmentView } from "@/lib/assessment/types";
import { FailedNotice } from "./Messages";
import ProgressView from "./ProgressView";
import { InsufficientView, PreviewView, ReportView } from "./ReportViews";
import UnlockForm from "./UnlockForm";
import { noteClass } from "./ui";

type Phase =
  | { kind: "polling"; run: number }
  | { kind: "view"; view: AssessmentView; justUnlocked: boolean };

const HEADINGS = {
  polling: "as-progress-heading",
  view: "as-result-heading",
} as const;

/**
 * One assessment from "in progress" to its result. Shared by the flow page
 * (§4.1) and the report page (§4.2 step 4). Expired (404) and switched-off
 * (403) answers are handed back to the page.
 */
export default function AssessmentSession({
  id,
  token,
  initialView,
  onExpired,
  onForbidden,
  restartAction,
  resuming = false,
}: {
  id: string;
  token: string;
  /** Known state, or null to start by polling. */
  initialView: AssessmentView | null;
  onExpired: () => void;
  onForbidden: () => void;
  /** "Start a new assessment" control, shown below every result. */
  restartAction: ReactNode;
  /** Started from stored state after a reload (no fresh submission). */
  resuming?: boolean;
}) {
  const t = useTranslations("Assessment");
  const [phase, setPhase] = useState<Phase>(() =>
    initialView && !isInProgress(initialView.status)
      ? { kind: "view", view: initialView, justUnlocked: false }
      : { kind: "polling", run: 0 },
  );

  // Move focus to the new section's heading when the phase changes (not on mount).
  const mounted = useRef(false);
  const phaseKey = phase.kind === "polling" ? `p${phase.run}` : `v${phase.view.status}${phase.view.unlocked}`;
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    document.getElementById(HEADINGS[phase.kind])?.focus();
  }, [phaseKey, phase.kind]);

  if (phase.kind === "polling") {
    return (
      <ProgressView
        key={phase.run}
        id={id}
        token={token}
        headingId={HEADINGS.polling}
        resuming={resuming && phase.run === 0}
        handlers={{
          onTerminal: (view) => setPhase({ kind: "view", view, justUnlocked: false }),
          onExpired,
          onForbidden,
        }}
      />
    );
  }

  const { view, justUnlocked } = phase;
  const headingId = HEADINGS.view;

  if (view.status === "ready" && view.unlocked && view.report) {
    return (
      <div className="flex flex-col gap-8">
        {justUnlocked && (
          <p role="status" className={noteClass}>
            {t("unlock.sentNote")}
          </p>
        )}
        <ReportView report={view.report} headingId={headingId} />
        <div>{restartAction}</div>
      </div>
    );
  }

  if (view.status === "ready" && view.preview) {
    return (
      <div className="flex flex-col gap-10">
        <PreviewView preview={view.preview} reportLang={view.language} headingId={headingId} />
        <UnlockForm
          id={view.assessment_id || id}
          token={token}
          onUnlocked={(v) => setPhase({ kind: "view", view: v, justUnlocked: true })}
          onNotReady={() => setPhase({ kind: "polling", run: Date.now() })}
          onExpired={onExpired}
        />
        <div>{restartAction}</div>
      </div>
    );
  }

  if (view.status === "insufficient" && view.insufficient) {
    return (
      <div className="flex flex-col gap-8">
        <InsufficientView data={view.insufficient} headingId={headingId} />
        <div>{restartAction}</div>
      </div>
    );
  }

  // failed, or a response that doesn't match its status: treat as failed.
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-6">
      <h2 id={headingId} tabIndex={-1} className="font-display text-2xl font-bold text-ink outline-none">
        {t("failed.heading")}
      </h2>
      <FailedNotice code={view.status === "failed" ? view.error_code : "internal"} />
      <div>{restartAction}</div>
    </section>
  );
}
