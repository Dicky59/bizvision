"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useStatusPolling, type PollingHandlers } from "@/lib/assessment/usePolling";
import type { Status } from "@/lib/assessment/types";
import { cn } from "@/lib/utils";
import { alertClass } from "./ui";

const STEPS = ["reading", "analysing", "writing"] as const;

function stepIndex(status: Status | undefined): number {
  if (status === "analysing") return 1;
  if (status === "writing") return 2;
  return 0; // pending, crawling, or no answer yet
}

/**
 * Polls while mounted and shows the step for the current status (§4.1 step 3,
 * §5.3). Mount only while the assessment is in progress.
 */
export default function ProgressView({
  id,
  token,
  handlers,
  headingId,
  resuming = false,
}: {
  id: string;
  token: string;
  handlers: PollingHandlers;
  headingId?: string;
  /** Resuming after a reload: show a neutral loading line until the first answer. */
  resuming?: boolean;
}) {
  const t = useTranslations("Assessment.progress");
  const tLoading = useTranslations("Assessment.reportPage");
  const { view, slow, timedOut, checking, checkAgain } = useStatusPolling(id, token, handlers);
  const current = stepIndex(view?.status);
  const currentLabel = t(`steps.${STEPS[current]}`);

  if (resuming && !view && !timedOut) {
    return (
      <p role="status" className="text-[15px] text-taupe">
        {tLoading("loading")}
      </p>
    );
  }

  return (
    <section aria-labelledby={headingId ?? "as-progress-heading"} className="flex flex-col gap-6">
      <h2
        id={headingId ?? "as-progress-heading"}
        tabIndex={-1}
        className="font-display text-2xl font-bold text-ink outline-none"
      >
        {t("heading")}
      </h2>

      <ol className="flex flex-col gap-3">
        {STEPS.map((step, i) => {
          const done = i < current;
          const active = i === current && !timedOut;
          return (
            <li
              key={step}
              aria-current={i === current ? "step" : undefined}
              className={cn(
                "flex items-center gap-3 text-[15px]",
                done ? "text-taupe" : active ? "text-ink font-medium" : "text-taupe/80",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-6 items-center justify-center rounded-full border font-mono text-[11px]",
                  done && "border-ochre-deep bg-ochre-deep text-paper",
                  active && "border-ochre-deep text-ochre-deep motion-safe:animate-pulse",
                  !done && !active && "border-bone",
                )}
              >
                {done ? "✓" : `0${i + 1}`}
              </span>
              {t(`steps.${step}`)}
            </li>
          );
        })}
      </ol>

      {/* Announces each step once (the text only changes when the step does), not every poll. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {timedOut ? "" : currentLabel}
      </p>

      <p className="text-sm text-taupe">{t("note")}</p>

      <div aria-live="polite">{slow && !timedOut && <p className="text-sm text-ink">{t("slow")}</p>}</div>

      {timedOut && (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className={alertClass}>
            {t("timeout")}
          </p>
          <Button type="button" variant="outline" onClick={checkAgain} disabled={checking}>
            {checking ? t("checking") : t("checkAgain")}
          </Button>
        </div>
      )}
    </section>
  );
}
