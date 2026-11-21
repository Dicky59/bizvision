import { defineRouting } from "next-intl/routing";

// Finnish-first: Finnish is unprefixed (/about), English lives under /en/...
// localeDetection is off on purpose — many Finnish business visitors browse in
// English and must not be bounced to /en. The language switcher covers English.
export const routing = defineRouting({
  locales: ["fi", "en"],
  defaultLocale: "fi",
  localePrefix: "as-needed",
  localeDetection: false,
});
