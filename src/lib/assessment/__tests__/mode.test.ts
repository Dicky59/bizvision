import { describe, expect, it } from "vitest";
import { AssessmentModeError, resolveAssessmentMode } from "../mode";

const API = "https://agents.bizvision.fi";

describe("resolveAssessmentMode", () => {
  it("defaults to mock with no env (local dev, tests)", () => {
    expect(resolveAssessmentMode({})).toEqual({ mode: "mock", apiBase: "" });
  });

  it("uses the real API when the API var is set outside previews", () => {
    expect(resolveAssessmentMode({ api: API })).toEqual({ mode: "real", apiBase: API });
    expect(resolveAssessmentMode({ api: `${API}/`, vercelEnv: "production" })).toEqual({
      mode: "real",
      apiBase: API,
    });
    expect(resolveAssessmentMode({ api: "http://localhost:8000", vercelEnv: "development" }).mode).toBe("real");
  });

  it("forces the mock on Vercel previews even if the API var is set", () => {
    expect(resolveAssessmentMode({ api: API, vercelEnv: "preview" }).mode).toBe("mock");
  });

  it("forces the mock with NEXT_PUBLIC_ASSESSMENT_MOCK=1 outside production", () => {
    expect(resolveAssessmentMode({ api: API, mock: "1" }).mode).toBe("mock");
    expect(resolveAssessmentMode({ api: API, mock: "0" }).mode).toBe("real");
  });

  describe("production guard", () => {
    it("fails a production build without the API var", () => {
      expect(() => resolveAssessmentMode({ vercelEnv: "production" })).toThrow(AssessmentModeError);
      expect(() => resolveAssessmentMode({ vercelEnv: "production", api: "  " })).toThrow(
        /NEXT_PUBLIC_ASSESSMENT_API is not set/,
      );
    });

    it("fails a production build forced onto the mock", () => {
      expect(() => resolveAssessmentMode({ vercelEnv: "production", api: API, mock: "1" })).toThrow(
        /NEXT_PUBLIC_ASSESSMENT_MOCK=1 is set/,
      );
    });
  });

  it("rejects an API var that is not a bare origin", () => {
    expect(() => resolveAssessmentMode({ api: "agents.bizvision.fi" })).toThrow(AssessmentModeError);
    expect(() => resolveAssessmentMode({ api: `${API}/v1` })).toThrow(AssessmentModeError);
  });
});
