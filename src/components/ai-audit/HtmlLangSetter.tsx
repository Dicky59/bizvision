"use client";

import { useEffect } from "react";

/**
 * /ai-audit lives outside the [locale] route tree, so the root layout — which
 * sets <html lang> once from getLocale() — always renders `lang="en"` here.
 * This corrects it on the client so the Finnish page announces itself as `fi`
 * to screen readers and translation tools. Small nicety on a page that sells
 * accessibility.
 */
export default function HtmlLangSetter({ lang }: { lang: string }) {
  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = previous;
    };
  }, [lang]);

  return null;
}
