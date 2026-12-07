"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { clearStored, FLOW_KEY, readStored } from "@/lib/assessment/storage";
import type { ApiErrorCode, Created } from "@/lib/assessment/types";
import AssessmentForm from "./AssessmentForm";
import AssessmentSession from "./AssessmentSession";
import { RequestError } from "./Messages";

type State =
  | { kind: "init" }
  | { kind: "form" }
  | { kind: "session"; id: string; token: string; run: number }
  | { kind: "ended"; reason: "expired" | "forbidden" };

/**
 * The /kartoitus flow (contract §4.1): form → progress → preview + unlock →
 * report. {assessment_id, token} live in sessionStorage `bv:assessment:flow`;
 * on load an existing entry is resumed (a 404 clears it and shows the form).
 */
export default function AssessmentFlow() {
  const t = useTranslations("Assessment");
  const [state, setState] = useState<State>({ kind: "init" });

  // sessionStorage is only readable after hydration.
  useEffect(() => {
    const stored = readStored(FLOW_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser-only storage
    setState(
      stored?.assessment_id
        ? { kind: "session", id: stored.assessment_id, token: stored.token, run: 0 }
        : { kind: "form" },
    );
  }, []);

  function restart() {
    clearStored(FLOW_KEY);
    setState({ kind: "form" });
  }

  const restartButton = (
    <Button type="button" variant="outline" onClick={restart}>
      {t("restart")}
    </Button>
  );

  if (state.kind === "init") {
    // Same height-ish placeholder for server and first client render.
    return <div aria-busy="true" className="min-h-[24rem]" />;
  }

  if (state.kind === "form") {
    return (
      <AssessmentForm
        onCreated={(c: Created) => setState({ kind: "session", id: c.assessment_id, token: c.token, run: Date.now() })}
      />
    );
  }

  if (state.kind === "ended") {
    const code: ApiErrorCode = state.reason === "forbidden" ? "unavailable" : "not_found";
    return (
      <div className="flex flex-col items-start gap-4">
        {state.reason === "expired" ? (
          <p role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {t("reportPage.expired")}
          </p>
        ) : (
          <RequestError code={code} />
        )}
        {restartButton}
      </div>
    );
  }

  return (
    <AssessmentSession
      key={state.run}
      id={state.id}
      token={state.token}
      initialView={null}
      resuming={state.run === 0}
      onExpired={() => {
        // §4.1.7: a 404 while resuming from storage just clears it and shows the form;
        // a 404 during a live run gets the expired-link message (§5.3).
        if (state.run === 0) {
          restart();
          return;
        }
        clearStored(FLOW_KEY);
        setState({ kind: "ended", reason: "expired" });
      }}
      onForbidden={() => setState({ kind: "ended", reason: "forbidden" })}
      restartAction={restartButton}
    />
  );
}
