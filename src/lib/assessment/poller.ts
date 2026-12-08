import { AssessmentApiError } from "./api";
import { isInProgress, type AssessmentView } from "./types";

// Status polling per contract §5.3, as a framework-free controller.
//
// - every 3 s while in progress; stop on a terminal state
// - one request at a time (the next is scheduled only after the previous settles)
// - paused while the tab is hidden; polls at once when it becomes visible
// - "slow" after 3 min, "timeout" (stop) after 5 min of wall-clock time
// - network errors / 5xx: retried on the next tick, count toward the limits
// - 404 (or a rejected id): "expired"; 403: "forbidden"
// - checkAgain(): exactly one call; terminal → shown, unfinished → polling
//   restarts with a fresh 5-minute limit

export const POLL_INTERVAL_MS = 3_000;
export const SLOW_AFTER_MS = 3 * 60_000;
export const GIVE_UP_AFTER_MS = 5 * 60_000;

export type PollEvent =
  | { type: "update"; view: AssessmentView }
  | { type: "terminal"; view: AssessmentView }
  | { type: "slow" }
  | { type: "timeout" }
  | { type: "restarted" }
  | { type: "expired" }
  | { type: "forbidden" };

export interface PollerOptions {
  fetchStatus: (signal: AbortSignal) => Promise<AssessmentView>;
  onEvent: (event: PollEvent) => void;
  now?: () => number;
  /** Anything with visibilityState + visibilitychange events (document by default). */
  doc?: Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">;
}

export interface Poller {
  start(): void;
  checkAgain(): Promise<void>;
  dispose(): void;
}

type FetchOutcome = "progress" | "terminal" | "transient" | "stop";

export function createPoller(opts: PollerOptions): Poller {
  const now = opts.now ?? (() => Date.now());
  const doc = opts.doc ?? document;

  let running = false;
  let disposed = false;
  let inFlight = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let controller: AbortController | null = null;
  let startedAt = 0;
  let slowSent = false;
  let listening = false;

  const emit = (e: PollEvent) => {
    if (!disposed) opts.onEvent(e);
  };

  const hidden = () => doc.visibilityState === "hidden";

  function clearTimer() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  }

  function schedule(delay: number) {
    clearTimer();
    if (!running || disposed || hidden()) return;
    timer = setTimeout(() => void tick(), delay);
  }

  async function fetchOnce(): Promise<FetchOutcome> {
    inFlight = true;
    controller = new AbortController();
    const signal = controller.signal;
    try {
      const view = await opts.fetchStatus(signal);
      if (disposed) return "stop";
      if (isInProgress(view.status)) {
        emit({ type: "update", view });
        return "progress";
      }
      emit({ type: "terminal", view });
      return "terminal";
    } catch (err) {
      if (disposed || signal.aborted) return "stop";
      if (err instanceof AssessmentApiError) {
        if (err.status === 404 || err.code === "not_found" || err.code === "invalid_request") {
          emit({ type: "expired" });
          return "stop";
        }
        if (err.status === 403) {
          emit({ type: "forbidden" });
          return "stop";
        }
      }
      return "transient";
    } finally {
      inFlight = false;
      controller = null;
    }
  }

  /** false when the 5-minute limit has been reached (polling stopped). */
  function withinLimits(): boolean {
    const elapsed = now() - startedAt;
    if (elapsed >= GIVE_UP_AFTER_MS) {
      running = false;
      clearTimer();
      emit({ type: "timeout" });
      return false;
    }
    if (elapsed >= SLOW_AFTER_MS && !slowSent) {
      slowSent = true;
      emit({ type: "slow" });
    }
    return true;
  }

  async function tick() {
    timer = null;
    if (!running || disposed || inFlight || hidden()) return;
    const outcome = await fetchOnce();
    if (outcome === "terminal" || outcome === "stop") {
      running = false;
      return;
    }
    if (!running || disposed) return;
    if (withinLimits()) schedule(POLL_INTERVAL_MS);
  }

  function onVisibility() {
    if (!running || disposed) return;
    if (hidden()) {
      clearTimer();
    } else if (!inFlight) {
      clearTimer();
      void tick();
    }
  }

  function listen() {
    if (listening) return;
    listening = true;
    doc.addEventListener("visibilitychange", onVisibility);
  }

  function begin() {
    running = true;
    startedAt = now();
    slowSent = false;
    listen();
  }

  return {
    start() {
      if (disposed || running) return;
      begin();
      void tick();
    },

    async checkAgain() {
      if (disposed || running || inFlight) return;
      const outcome = await fetchOnce();
      if (outcome === "progress") {
        begin();
        emit({ type: "restarted" });
        schedule(POLL_INTERVAL_MS);
      } else if (outcome === "transient") {
        emit({ type: "timeout" });
      }
    },

    dispose() {
      disposed = true;
      running = false;
      clearTimer();
      controller?.abort();
      if (listening) doc.removeEventListener("visibilitychange", onVisibility);
      listening = false;
    },
  };
}
