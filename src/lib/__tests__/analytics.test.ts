import { describe, expect, it } from "vitest";
import { redactAnalyticsUrl } from "../analytics";

describe("redactAnalyticsUrl", () => {
  it("drops the fragment (the token) on assessment pages, and the query too", () => {
    expect(redactAnalyticsUrl("https://www.bizvision.fi/kartoitus/raportti#tok")).toBe(
      "https://www.bizvision.fi/kartoitus/raportti",
    );
    expect(redactAnalyticsUrl("https://www.bizvision.fi/en/assessment/unsubscribe?x=1#tok")).toBe(
      "https://www.bizvision.fi/en/assessment/unsubscribe",
    );
    expect(redactAnalyticsUrl("https://www.bizvision.fi/kartoitus?utm_source=x")).toBe(
      "https://www.bizvision.fi/kartoitus",
    );
  });

  it("drops fragments everywhere else but keeps queries", () => {
    expect(redactAnalyticsUrl("https://www.bizvision.fi/ai-audit?utm_source=x#audit")).toBe(
      "https://www.bizvision.fi/ai-audit?utm_source=x",
    );
    expect(redactAnalyticsUrl("https://www.bizvision.fi/kartoitusx#a")).toBe("https://www.bizvision.fi/kartoitusx");
  });

  it("handles non-absolute input", () => {
    expect(redactAnalyticsUrl("/kartoitus/raportti#tok")).toBe("/kartoitus/raportti");
  });
});
