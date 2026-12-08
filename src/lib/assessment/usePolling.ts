"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getStatus } from "./api";
import { createPoller, type Poller } from "./poller";
import type { AssessmentView } from "./types";

export interface PollingState {
  /** Latest in-progress view (null until the first answer). */
  view: AssessmentView | null;
  slow: boolean;
  timedOut: boolean;
  checking: boolean;
}

export interface PollingHandlers {
  onTerminal: (view: AssessmentView) => void;
  onExpired: () => void;
  onForbidden: () => void;
}

/**
 * Polls the status endpoint for one assessment while mounted. Mount the
 * component that uses this only while the assessment is in progress, so each
 * run starts from a fresh state.
 */
export function useStatusPolling(id: string, token: string, handlers: PollingHandlers) {
  const [state, setState] = useState<PollingState>({ view: null, slow: false, timedOut: false, checking: false });
  const handlersRef = useRef(handlers);
  const pollerRef = useRef<Poller | null>(null);

  useEffect(() => {
    handlersRef.current = handlers;
  });

  useEffect(() => {
    const poller = createPoller({
      fetchStatus: (signal) => getStatus(id, token, signal),
      onEvent: (e) => {
        switch (e.type) {
          case "update":
            setState((s) => ({ ...s, view: e.view }));
            break;
          case "slow":
            setState((s) => ({ ...s, slow: true }));
            break;
          case "timeout":
            setState((s) => ({ ...s, timedOut: true, checking: false }));
            break;
          case "restarted":
            setState((s) => ({ ...s, timedOut: false, slow: false, checking: false }));
            break;
          case "terminal":
            handlersRef.current.onTerminal(e.view);
            break;
          case "expired":
            handlersRef.current.onExpired();
            break;
          case "forbidden":
            handlersRef.current.onForbidden();
            break;
        }
      },
    });
    pollerRef.current = poller;
    poller.start();
    return () => {
      poller.dispose();
      pollerRef.current = null;
    };
  }, [id, token]);

  const checkAgain = useCallback(() => {
    const p = pollerRef.current;
    if (!p) return;
    setState((s) => ({ ...s, checking: true }));
    void p.checkAgain().finally(() => setState((s) => ({ ...s, checking: false })));
  }, []);

  return { ...state, checkAgain };
}
