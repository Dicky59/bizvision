import { describe, expect, it } from "vitest";
import { formatHoursRange, formatSizeId, isSafeAuditUrl, retryAfterMinutes } from "../format";

describe("format", () => {
  it("hours: en dash, one decimal, decimal comma in Finnish", () => {
    expect(formatHoursRange(2, 4, "fi")).toBe("2–4");
    expect(formatHoursRange(0.5, 1.5, "fi")).toBe("0,5–1,5");
    expect(formatHoursRange(0.5, 1.5, "en")).toBe("0.5–1.5");
    expect(formatHoursRange(1.25, 2.75, "en")).toBe("1.3–2.8");
    expect(formatHoursRange(3, 3, "fi")).toBe("3");
  });

  it("company sizes show an en dash", () => {
    expect(["1-4", "5-19", "20-49", "50-249", "250+"].map(formatSizeId)).toEqual([
      "1–4",
      "5–19",
      "20–49",
      "50–249",
      "250+",
    ]);
  });

  it("audit_url: https only", () => {
    expect(isSafeAuditUrl("https://www.bizvision.fi/ai-audit")).toBe(true);
    expect(isSafeAuditUrl("http://www.bizvision.fi/ai-audit")).toBe(false);
    expect(isSafeAuditUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeAuditUrl("//evil.example")).toBe(false);
    expect(isSafeAuditUrl(null)).toBe(false);
  });

  it("Retry-After rounds up to minutes", () => {
    expect(retryAfterMinutes(1800)).toBe(30);
    expect(retryAfterMinutes(61)).toBe(2);
    expect(retryAfterMinutes(5)).toBe(1);
    expect(retryAfterMinutes(null)).toBeNull();
  });
});
