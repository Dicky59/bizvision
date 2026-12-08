// sessionStorage only (contract §4.1–§4.5): never localStorage, never cookies.
// Every access is guarded: Safari private mode and blocked storage throw.

export const FLOW_KEY = "bv:assessment:flow";
export const REPORT_KEY = "bv:assessment:report";
export const UNSUBSCRIBE_KEY = "bv:assessment:unsubscribe";

export type StorageKey = typeof FLOW_KEY | typeof REPORT_KEY | typeof UNSUBSCRIBE_KEY;

export interface StoredAssessment {
  assessment_id: string | null;
  token: string;
}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

export function readStored(key: StorageKey): StoredAssessment | null {
  try {
    const raw = storage()?.getItem(key);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<StoredAssessment> | null;
    if (!v || typeof v.token !== "string" || !v.token) return null;
    const id = typeof v.assessment_id === "string" && v.assessment_id ? v.assessment_id : null;
    return { assessment_id: id, token: v.token };
  } catch {
    return null;
  }
}

export function writeStored(key: StorageKey, value: StoredAssessment): boolean {
  try {
    const s = storage();
    if (!s) return false;
    s.setItem(key, JSON.stringify({ assessment_id: value.assessment_id, token: value.token }));
    return true;
  } catch {
    return false;
  }
}

export function clearStored(key: StorageKey): void {
  try {
    storage()?.removeItem(key);
  } catch {
    // nothing to clear
  }
}
