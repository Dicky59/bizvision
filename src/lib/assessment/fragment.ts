import { readStored, writeStored, type StorageKey } from "./storage";

/**
 * Contract §4.2 step 1–2 (and §4.5): read the token from the fragment, store
 * it FIRST, THEN drop the fragment from the address bar. Without a fragment,
 * fall back to sessionStorage — that is what makes F5 work after the fragment
 * is gone.
 *
 * Returns the token, or null when neither exists. Never logs.
 */
export function takeTokenFromFragment(key: StorageKey): string | null {
  const raw = window.location.hash.replace(/^#/, "");
  if (raw) {
    let token = raw;
    try {
      token = decodeURIComponent(raw);
    } catch {
      // keep it as-is
    }
    // 1.1 store first …
    writeStored(key, { assessment_id: null, token });
    // 1.2 … then remove the fragment.
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    if (token) return token;
  }
  return readStored(key)?.token ?? null;
}
