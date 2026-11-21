import type { Metadata } from "next";

// Intentionally a pass-through: <html>/<body> live in src/app/[locale]/layout.tsx
// so `lang` comes from the route's locale param (next-intl's recommended
// structure, and what keeps the pages statically renderable).
export const metadata: Metadata = {
  metadataBase: new URL("https://www.bizvision.fi"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
