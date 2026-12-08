"use client";

import { useTranslations } from "next-intl";

/**
 * The `fax` honeypot (contract §4.4): visually off-screen (not display:none),
 * out of the Tab order, aria-hidden wrapper, labelled "Fax" with a
 * "leave this field empty" hint for anyone who reaches it anyway.
 */
export default function Honeypot({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useTranslations("Assessment.honeypot");
  return (
    <div className="sr-offscreen" aria-hidden="true" data-testid="honeypot">
      <label htmlFor={id}>
        {t("label")} <span>({t("hint")})</span>
      </label>
      <input
        id={id}
        type="text"
        name="fax"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
      />
    </div>
  );
}
