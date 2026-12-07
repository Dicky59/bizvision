/**
 * Dev chrome, not product copy: kept out of the messages files and the
 * copy-approval flow on purpose. Shown only when the assessment runs on the
 * mock transport (local dev, previews, tests), never in real mode.
 */
const TEXT: Record<string, string> = {
  fi: "Esikatselu: tämä sivu käyttää testidataa. Syöttämääsi sivustoa ei lueta, ja raportti on aina sama esimerkki.",
  en: "Preview: this page uses test data. The website you enter is not read, and the report is always the same example.",
};

export default function MockModeBanner({ locale }: { locale: string }) {
  // Inlined at build time by next.config.ts; read at render so tests can stub it.
  if (process.env.ASSESSMENT_MODE === "real") return null;
  return (
    <div
      role="note"
      data-testid="assessment-mock-banner"
      lang={locale === "en" ? "en" : "fi"}
      className="bg-amber-100 text-amber-950 border-b border-amber-300"
    >
      <p className="mx-auto max-w-3xl px-6 lg:px-8 py-3 text-sm font-medium">{TEXT[locale] ?? TEXT.fi}</p>
    </div>
  );
}
