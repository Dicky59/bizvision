import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

// Root-level 404. A custom `[locale]/not-found.tsx` makes Next fall back to its
// client-recovered error shell (no server HTML, no <html lang>), whereas a root
// not-found that renders its own <html> is server-rendered. It sits outside the
// [locale] layout (no provider/fonts), so it is deliberately self-contained and
// bilingual: the page language is fi (the default locale), en is marked inline.
export const metadata: Metadata = {
  title: "404 | BizVision",
  robots: { index: false },
};

const linkBase =
  "inline-flex h-12 items-center justify-center rounded px-6 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep";
const primaryLink = `${linkBase} bg-ochre text-hero-text hover:bg-ochre-deep`;
const secondaryLink = `${linkBase} text-ochre-deep ring-1 ring-inset ring-ochre-deep hover:bg-ochre-deep hover:text-hero-text`;

export default function NotFound() {
  return (
    <html lang="fi">
      <body className="bg-paper font-sans text-ink antialiased">
        <main className="mx-auto max-w-3xl px-6 py-24 lg:px-8 lg:py-32">
          <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.12em] text-ochre-deep">
            {"// 404"}
          </p>
          <h1
            className="mb-6 font-bold leading-tight"
            style={{ fontSize: "clamp(2rem, 5vw, 3rem)" }}
          >
            Sivua ei löytynyt /{" "}
            <span lang="en" className="text-taupe">
              Page not found
            </span>
          </h1>
          <p className="mb-2 max-w-xl text-lg">
            Hakemaasi sivua ei ole olemassa tai se on siirretty.
          </p>
          <p lang="en" className="mb-10 max-w-xl text-lg text-taupe">
            The page you are looking for doesn&apos;t exist or has moved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className={primaryLink}>
              Etusivu
            </Link>
            <Link
              href="/en"
              lang="en"
              hrefLang="en"
              className={secondaryLink}
            >
              Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
