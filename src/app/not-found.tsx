import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

// Root-level 404. A custom `[locale]/not-found.tsx` makes Next fall back to its
// client-recovered error shell (no server HTML, no <html lang>), whereas a root
// not-found that renders its own <html> is server-rendered. It sits outside the
// [locale] layout (no provider/fonts), so it is deliberately self-contained and
// bilingual: fi is the default locale, en is offered alongside.
export const metadata: Metadata = {
  title: "404 | BizVision",
  robots: { index: false },
};

const linkClass =
  "inline-flex h-12 items-center justify-center rounded bg-ochre px-6 text-base font-medium text-hero-text transition-colors hover:bg-ochre-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep";

export default function NotFound() {
  return (
    <html lang="fi">
      <body className="bg-paper font-sans text-ink antialiased">
        <main className="mx-auto max-w-3xl px-6 py-24 lg:px-8 lg:py-32">
          <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.12em] text-ochre-deep">
            {"// 404"}
          </p>
          <h1
            className="mb-4 font-bold leading-tight"
            style={{ fontSize: "clamp(2rem, 5vw, 3rem)" }}
          >
            Sivua ei löytynyt
          </h1>
          <p className="mb-10 max-w-xl text-lg text-taupe">
            Hakemaasi sivua ei ole olemassa tai se on siirretty.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className={linkClass}>
              Takaisin etusivulle
            </Link>
            <Link
              href="/en"
              lang="en"
              hrefLang="en"
              className="text-base font-medium text-ochre-deep underline underline-offset-4 hover:text-ink"
            >
              Page not found — back to the English site
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
