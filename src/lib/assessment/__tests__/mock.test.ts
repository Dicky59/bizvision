import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAssessment, getReportByToken, getStatus, unlockAssessment, unsubscribe } from "../api";
import type { CreateBody } from "../types";
import { requestLog } from "../../../../test/msw";

const base: CreateBody = {
  url: "esimerkki.fi",
  industry: "retail",
  company_size: "5-19",
  pain_point: null,
  visitor_has: [],
  language: "fi",
  fax: "",
};

describe("mock transport", () => {
  beforeEach(async () => {
    // Load the lazily imported mock before faking the clock.
    await import("../mock");
    process.env.ASSESSMENT_MODE = "mock";
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  // Attach handlers before advancing the clock so rejections are never unhandled.
  async function run<T>(p: Promise<T>): Promise<T> {
    const settled = p.then(
      (value) => ({ ok: true as const, value }),
      (error: unknown) => ({ ok: false as const, error }),
    );
    await vi.advanceTimersByTimeAsync(400);
    const r = await settled;
    if (r.ok) return r.value;
    throw r.error;
  }

  it("walks pending → … → ready (locked) → unlocked, and never hits the network", async () => {
    const c = await run(createAssessment(base));
    expect((await run(getStatus(c.assessment_id, c.token))).status).toBe("pending");
    await vi.advanceTimersByTimeAsync(4_000);
    expect((await run(getStatus(c.assessment_id, c.token))).status).toBe("crawling");
    await vi.advanceTimersByTimeAsync(10_000);
    const ready = await run(getStatus(c.assessment_id, c.token));
    expect(ready).toMatchObject({ status: "ready", unlocked: false, assessment_id: c.assessment_id });
    expect(ready.preview).not.toBeNull();

    const unlocked = await run(
      unlockAssessment(c.assessment_id, c.token, {
        name: "A",
        email: "a@b.fi",
        contact_consent: true,
        reminder_consent: false,
        fax: "",
      }),
    );
    expect(unlocked).toMatchObject({ unlocked: true, status: "ready" });
    expect(unlocked.report?.language).toBe("fi");
    expect(requestLog).toHaveLength(0);
  });

  it("magic URLs produce the documented errors", async () => {
    await expect(run(createAssessment({ ...base, url: "forbidden.test" }))).rejects.toMatchObject({ status: 403, code: "forbidden" });
    await expect(run(createAssessment({ ...base, url: "ratelimited.test" }))).rejects.toMatchObject({ code: "rate_limited", retryAfter: 1800 });
    await expect(run(createAssessment({ ...base, url: "invalidurl.test" }))).rejects.toMatchObject({ code: "invalid_url" });
  });

  it("report tokens: expired → 404, locked → preview, other → unlocked", async () => {
    await expect(run(getReportByToken("expired"))).rejects.toMatchObject({ code: "not_found" });
    expect((await run(getReportByToken("locked"))).unlocked).toBe(false);
    expect((await run(getReportByToken("anything"))).unlocked).toBe(true);
    await expect(run(unsubscribe("expired"))).rejects.toMatchObject({ code: "not_found" });
    await expect(run(unsubscribe("ok"))).resolves.toBeUndefined();
  });
});
