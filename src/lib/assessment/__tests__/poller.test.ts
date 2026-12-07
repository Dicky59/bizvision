import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import pending from "@fixtures/status-pending.json";
import writing from "@fixtures/status-writing.json";
import readyLocked from "@fixtures/ready-locked.json";
import { AssessmentApiError } from "../api";
import { createPoller, GIVE_UP_AFTER_MS, POLL_INTERVAL_MS, SLOW_AFTER_MS, type PollEvent } from "../poller";
import type { AssessmentView } from "../types";

const PENDING = pending as AssessmentView;
const WRITING = writing as AssessmentView;
const READY = readyLocked as AssessmentView;

class FakeDoc extends EventTarget {
  visibilityState: DocumentVisibilityState = "visible";
  set(state: DocumentVisibilityState) {
    this.visibilityState = state;
    this.dispatchEvent(new Event("visibilitychange"));
  }
}

function setup(fetchStatus: (signal: AbortSignal) => Promise<AssessmentView>) {
  const events: PollEvent["type"][] = [];
  const doc = new FakeDoc();
  const fetchSpy = vi.fn(fetchStatus);
  const poller = createPoller({
    fetchStatus: fetchSpy,
    onEvent: (e) => events.push(e.type),
    doc: doc as unknown as Document,
  });
  return { poller, events, doc, fetchSpy };
}

describe("status poller (§5.3)", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("polls at once, then every 3 s, and stops on a terminal state", async () => {
    const answers = [PENDING, WRITING, READY];
    const { poller, events, fetchSpy } = setup(async () => answers.shift() ?? READY);
    poller.start();
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS - 1);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS * 5);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(events).toEqual(["update", "update", "terminal"]);
  });

  it("never overlaps requests: the next one waits for a slow answer", async () => {
    let active = 0;
    let maxActive = 0;
    const { poller, fetchSpy } = setup(async () => {
      active++;
      maxActive = Math.max(maxActive, active);
      await new Promise((r) => setTimeout(r, 10_000));
      active--;
      return PENDING;
    });
    poller.start();
    await vi.advanceTimersByTimeAsync(9_000);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1_000 + POLL_INTERVAL_MS);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(maxActive).toBe(1);
    poller.dispose();
  });

  it("pauses while hidden and polls at once when visible again", async () => {
    const { poller, doc, fetchSpy } = setup(async () => PENDING);
    poller.start();
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    doc.set("hidden");
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    doc.set("visible");
    await vi.advanceTimersByTimeAsync(0);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    poller.dispose();
  });

  it("flags 'slow' once at 3 min, keeps polling, and stops with 'timeout' at 5 min", async () => {
    const { poller, events, fetchSpy } = setup(async () => PENDING);
    poller.start();
    await vi.advanceTimersByTimeAsync(SLOW_AFTER_MS - POLL_INTERVAL_MS);
    expect(events).not.toContain("slow");
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS);
    expect(events.filter((e) => e === "slow")).toHaveLength(1);
    expect(events).not.toContain("timeout");

    await vi.advanceTimersByTimeAsync(GIVE_UP_AFTER_MS - SLOW_AFTER_MS);
    expect(events.at(-1)).toBe("timeout");
    expect(events.filter((e) => e === "slow")).toHaveLength(1);
    const calls = fetchSpy.mock.calls.length;
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(fetchSpy.mock.calls.length).toBe(calls);
  });

  it("network errors and 5xx are retried on the next tick and count toward the 5 minutes", async () => {
    const { poller, events, fetchSpy } = setup(async () => {
      throw new AssessmentApiError(503, "unavailable");
    });
    poller.start();
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS * 3);
    expect(fetchSpy).toHaveBeenCalledTimes(4);
    await vi.advanceTimersByTimeAsync(GIVE_UP_AFTER_MS);
    expect(events).toContain("timeout");
  });

  it("404 ends polling as expired; 403 as forbidden", async () => {
    const a = setup(async () => {
      throw new AssessmentApiError(404, "not_found");
    });
    a.poller.start();
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS * 3);
    expect(a.fetchSpy).toHaveBeenCalledTimes(1);
    expect(a.events).toEqual(["expired"]);

    const b = setup(async () => {
      throw new AssessmentApiError(403, "forbidden");
    });
    b.poller.start();
    await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS * 3);
    expect(b.fetchSpy).toHaveBeenCalledTimes(1);
    expect(b.events).toEqual(["forbidden"]);
  });

  describe("check again after the timeout", () => {
    async function timedOut(next: () => Promise<AssessmentView>) {
      let mode: "pending" | "next" = "pending";
      const s = setup(() => (mode === "pending" ? Promise.resolve(PENDING) : next()));
      s.poller.start();
      await vi.advanceTimersByTimeAsync(GIVE_UP_AFTER_MS);
      expect(s.events.at(-1)).toBe("timeout");
      mode = "next";
      s.fetchSpy.mockClear();
      return s;
    }

    it("makes exactly one call and shows a terminal state", async () => {
      const s = await timedOut(async () => READY);
      await s.poller.checkAgain();
      await vi.advanceTimersByTimeAsync(60_000);
      expect(s.fetchSpy).toHaveBeenCalledTimes(1);
      expect(s.events.at(-1)).toBe("terminal");
    });

    it("restarts polling with a new 5-minute limit when still running", async () => {
      const s = await timedOut(async () => WRITING);
      await s.poller.checkAgain();
      expect(s.fetchSpy).toHaveBeenCalledTimes(1);
      expect(s.events.slice(-2)).toEqual(["update", "restarted"]);
      await vi.advanceTimersByTimeAsync(POLL_INTERVAL_MS);
      expect(s.fetchSpy).toHaveBeenCalledTimes(2);
      await vi.advanceTimersByTimeAsync(GIVE_UP_AFTER_MS - 2 * POLL_INTERVAL_MS);
      expect(s.events.at(-1)).not.toBe("timeout");
      await vi.advanceTimersByTimeAsync(2 * POLL_INTERVAL_MS);
      expect(s.events.at(-1)).toBe("timeout");
    });

    it("stays timed out on a network error", async () => {
      const s = await timedOut(async () => {
        throw new AssessmentApiError(0, "unavailable");
      });
      await s.poller.checkAgain();
      await vi.advanceTimersByTimeAsync(60_000);
      expect(s.fetchSpy).toHaveBeenCalledTimes(1);
      expect(s.events.at(-1)).toBe("timeout");
    });
  });

  it("dispose aborts the request in flight and stops everything", async () => {
    let seen: AbortSignal | undefined;
    const { poller, events, fetchSpy } = setup((signal) => {
      seen = signal;
      return new Promise(() => {});
    });
    poller.start();
    await vi.advanceTimersByTimeAsync(0);
    poller.dispose();
    expect(seen?.aborted).toBe(true);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(events).toEqual([]);
  });
});
