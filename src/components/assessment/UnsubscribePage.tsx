"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { AssessmentApiError, unsubscribe } from "@/lib/assessment/api";
import { takeTokenFromFragment } from "@/lib/assessment/fragment";
import { clearStored, UNSUBSCRIBE_KEY } from "@/lib/assessment/storage";
import { RequestError } from "./Messages";
import { alertClass, noteClass } from "./ui";

type State =
  | { kind: "init" }
  | { kind: "missing" }
  | { kind: "ready"; token: string; sending: boolean; failed: boolean }
  | { kind: "done" }
  | { kind: "expired" };

/**
 * /kartoitus/lopeta#<token> (contract §4.5). Fragment handled like the report
 * page. NOTHING is sent on load (mail scanners open links): the POST happens
 * only on the button click.
 */
export default function UnsubscribePage() {
  const t = useTranslations("Assessment");
  const [state, setState] = useState<State>({ kind: "init" });
  const inFlight = useRef(false);

  useEffect(() => {
    const token = takeTokenFromFragment(UNSUBSCRIBE_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- result of reading browser-only state
    setState(token ? { kind: "ready", token, sending: false, failed: false } : { kind: "missing" });
  }, []);

  async function handleClick() {
    if (state.kind !== "ready" || inFlight.current) return;
    inFlight.current = true;
    const { token } = state;
    setState({ kind: "ready", token, sending: true, failed: false });
    try {
      await unsubscribe(token);
      setState({ kind: "done" });
    } catch (err) {
      if (err instanceof AssessmentApiError && err.code === "not_found") {
        clearStored(UNSUBSCRIBE_KEY);
        setState({ kind: "expired" });
      } else {
        setState({ kind: "ready", token, sending: false, failed: true });
      }
    } finally {
      inFlight.current = false;
    }
  }

  switch (state.kind) {
    case "init":
      return <div aria-busy="true" className="min-h-[10rem]" />;
    case "missing":
      return (
        <p role="alert" className={alertClass}>
          {t("reportPage.missingToken")}
        </p>
      );
    case "done":
      return (
        <p role="status" className={noteClass}>
          {t("unsubscribe.done")}
        </p>
      );
    case "expired":
      return (
        <p role="alert" className={alertClass}>
          {t("unsubscribe.expired")}
        </p>
      );
    case "ready":
      return (
        <div className="flex flex-col items-start gap-5">
          {state.failed && <RequestError code="unavailable" />}
          <p className="text-lg text-ink">{t("unsubscribe.question")}</p>
          <p className="text-[15px] text-taupe">{t("unsubscribe.explainer")}</p>
          <Button type="button" onClick={handleClick} disabled={state.sending}>
            {state.sending ? t("unsubscribe.sending") : t("unsubscribe.button")}
          </Button>
        </div>
      );
  }
}
