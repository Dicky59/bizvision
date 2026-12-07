/** "2–4", "0,5–1,5" (fi) — en dash, at most one decimal, locale separators. */
export function formatHoursRange(min: number, max: number, locale: string): string {
  const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const a = nf.format(min);
  const b = nf.format(max);
  return a === b ? a : `${a}–${b}`;
}

/** Company size id ("5-19") → display ("5–19"): ASCII hyphen → en dash. */
export function formatSizeId(id: string): string {
  return id.replace("-", "–");
}

/** The only link rendered from API data is next_step.audit_url, and only if it is https. */
export function isSafeAuditUrl(url: unknown): url is string {
  if (typeof url !== "string" || !url.startsWith("https://")) return false;
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

/** Retry-After seconds → whole minutes, rounded up (min 1). */
export function retryAfterMinutes(seconds: number | null): number | null {
  if (seconds == null || !Number.isFinite(seconds) || seconds <= 0) return null;
  return Math.max(1, Math.ceil(seconds / 60));
}
