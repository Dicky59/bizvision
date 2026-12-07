import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { resolveAssessmentMode } from "./src/lib/assessment/mode";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Assessment API: real or fixture mock. Throws (fails the build) if a production
// build would run on the mock. See src/lib/assessment/mode.ts.
const assessment = resolveAssessmentMode({
  api: process.env.NEXT_PUBLIC_ASSESSMENT_API,
  mock: process.env.NEXT_PUBLIC_ASSESSMENT_MOCK,
  vercelEnv: process.env.VERCEL_ENV,
});

// Default locale is fi (unprefixed). Explicit 301s throughout: `permanent: true`
// would emit 308. Next's built-in trailing-slash redirect is also 308 and runs
// first, so it is disabled and replaced by the last rule below.
// Old English URLs (/about etc.) can NOT redirect to /en/*: they are now the
// Finnish URLs.
const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  env: {
    ASSESSMENT_MODE: assessment.mode,
    ASSESSMENT_API_BASE: assessment.apiBase,
  },
  async redirects() {
    return [
      // Legacy standalone audit page → locale routing (before generic /fi rules).
      { source: "/ai-audit/en{/}?", destination: "/en/ai-audit", statusCode: 301 },
      // Former /fi prefix is now the unprefixed default locale.
      { source: "/fi{/}?", destination: "/", statusCode: 301 },
      { source: "/fi/:path+{/}?", destination: "/:path+", statusCode: 301 },
      // Trailing slash → canonical slashless URL (single hop).
      { source: "/:path+/", destination: "/:path+", statusCode: 301 },
    ];
  },
};

export default withNextIntl(nextConfig);
