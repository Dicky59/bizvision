// URL redaction for Vercel Web Analytics (A6 contract §4: analytics must never
// see the assessment token, which lives in the URL fragment until the page
// removes it — and a page view can fire before that happens).
//
// - Every event: the fragment is dropped.
// - Assessment routes: only origin + pathname are kept (no query either).

const ASSESSMENT_PATH = /^\/(?:en\/assessment|kartoitus)(?:\/|$)/;

export function redactAnalyticsUrl(url: string): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    // Not absolute: strip a fragment textually and give up on the rest.
    return url.split("#")[0];
  }
  u.hash = "";
  if (ASSESSMENT_PATH.test(u.pathname)) u.search = "";
  return u.toString();
}
