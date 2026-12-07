import { describe, expect, it, vi } from "vitest";
import { takeTokenFromFragment } from "../fragment";
import { readStored, REPORT_KEY, UNSUBSCRIBE_KEY, writeStored } from "../storage";

describe("takeTokenFromFragment", () => {
  it("stores the token BEFORE replaceState removes the fragment", () => {
    window.history.replaceState(null, "", "/kartoitus/raportti?x=1#tok-123");
    const seenAtReplace: unknown[] = [];
    const spy = vi.spyOn(window.history, "replaceState").mockImplementation(function (this: History, ...args) {
      seenAtReplace.push(readStored(REPORT_KEY));
      return History.prototype.replaceState.apply(this, args as Parameters<History["replaceState"]>);
    });

    expect(takeTokenFromFragment(REPORT_KEY)).toBe("tok-123");
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(null, "", "/kartoitus/raportti?x=1");
    expect(seenAtReplace[0]).toEqual({ assessment_id: null, token: "tok-123" });
    expect(window.location.hash).toBe("");
    expect(window.location.href).not.toContain("tok-123");
  });

  it("falls back to sessionStorage when there is no fragment (F5)", () => {
    writeStored(UNSUBSCRIBE_KEY, { assessment_id: null, token: "stored" });
    window.history.replaceState(null, "", "/kartoitus/lopeta");
    const spy = vi.spyOn(window.history, "replaceState");
    expect(takeTokenFromFragment(UNSUBSCRIBE_KEY)).toBe("stored");
    expect(spy).not.toHaveBeenCalled();
  });

  it("a new fragment replaces an older stored token", () => {
    writeStored(REPORT_KEY, { assessment_id: "0b5e7f3a-6c1d-4e2b-9a8f-2d4c6e8a1b3c", token: "old" });
    window.history.replaceState(null, "", "/kartoitus/raportti#new");
    expect(takeTokenFromFragment(REPORT_KEY)).toBe("new");
    expect(readStored(REPORT_KEY)).toEqual({ assessment_id: null, token: "new" });
  });

  it("returns null with neither fragment nor storage", () => {
    window.history.replaceState(null, "", "/kartoitus/raportti");
    expect(takeTokenFromFragment(REPORT_KEY)).toBeNull();
  });

  it("never touches localStorage or cookies", () => {
    window.history.replaceState(null, "", "/kartoitus/raportti#abc");
    takeTokenFromFragment(REPORT_KEY);
    expect(window.localStorage.length).toBe(0);
    expect(document.cookie).toBe("");
  });
});
