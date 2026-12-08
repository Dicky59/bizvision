// Decides whether the assessment pages talk to the real API or to the
// fixture-backed mock. Pure and dependency-free: next.config.ts calls it at
// build time and inlines the result, and the tests call it directly.
//
// real  ⇔ NEXT_PUBLIC_ASSESSMENT_API is set, this is not a Vercel preview, and
//         NEXT_PUBLIC_ASSESSMENT_MOCK is not "1".
// mock  ⇔ anything else (local dev, previews, tests by default).
//
// A production build must never run on the mock: it would show invented
// reports to real visitors. So a production build that resolves to mock, for
// whatever reason, fails.

export type AssessmentMode = "real" | "mock";

export interface AssessmentModeEnv {
  /** NEXT_PUBLIC_ASSESSMENT_API */
  api?: string;
  /** NEXT_PUBLIC_ASSESSMENT_MOCK */
  mock?: string;
  /** VERCEL_ENV: "production" | "preview" | "development" | undefined */
  vercelEnv?: string;
}

export interface ResolvedAssessmentMode {
  mode: AssessmentMode;
  /** API base without a trailing slash; "" in mock mode. */
  apiBase: string;
}

export class AssessmentModeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AssessmentModeError";
  }
}

export function resolveAssessmentMode(env: AssessmentModeEnv): ResolvedAssessmentMode {
  const api = (env.api ?? "").trim().replace(/\/+$/, "");
  const forcedMock = env.mock === "1";
  const isPreview = env.vercelEnv === "preview";
  const mode: AssessmentMode = api && !isPreview && !forcedMock ? "real" : "mock";

  if (env.vercelEnv === "production" && mode === "mock") {
    const reason = forcedMock
      ? "NEXT_PUBLIC_ASSESSMENT_MOCK=1 is set"
      : "NEXT_PUBLIC_ASSESSMENT_API is not set";
    throw new AssessmentModeError(
      `Assessment would run on the mock in a production build (${reason}). ` +
        "Set NEXT_PUBLIC_ASSESSMENT_API=https://agents.bizvision.fi for Production " +
        "and make sure NEXT_PUBLIC_ASSESSMENT_MOCK is not 1.",
    );
  }

  if (mode === "real" && !/^https?:\/\/[^/\s]+$/.test(api)) {
    throw new AssessmentModeError(
      `NEXT_PUBLIC_ASSESSMENT_API must be an origin like https://agents.bizvision.fi (got "${api}").`,
    );
  }

  return { mode, apiBase: mode === "real" ? api : "" };
}
