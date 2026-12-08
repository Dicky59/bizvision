import { cn } from "@/lib/utils";

// Shared class strings, matching the existing forms (AuditForm, ContactForm).

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep";

export function inputClass(invalid: boolean, extra?: string) {
  return cn(
    "w-full rounded border bg-paper text-ink text-[15px] placeholder:text-taupe/70",
    "transition-colors focus:outline-none",
    focusRing,
    "disabled:opacity-50",
    invalid ? "border-red-600" : "border-bone",
    extra,
  );
}

export const labelClass = "text-[13px] text-taupe";
export const fieldErrorClass = "text-xs text-red-700";
export const eyebrowClass = "font-mono text-[11px] uppercase tracking-[0.12em] text-ochre-deep";
export const linkClass = cn("underline underline-offset-2 hover:text-ochre-deep rounded-sm", focusRing);
export const alertClass = "rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800";
export const noteClass = "rounded border border-bone bg-surface px-4 py-3 text-sm text-ink";
export const checkboxClass = cn("mt-0.5 size-4 shrink-0 accent-ochre-deep", focusRing);
