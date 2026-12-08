import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import fi from "@/messages/fi.json";
import en from "@/messages/en.json";

export function renderIntl(ui: ReactElement, locale: "fi" | "en" = "fi") {
  document.documentElement.lang = locale;
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === "fi" ? fi : en} timeZone="Europe/Helsinki">
      {ui}
    </NextIntlClientProvider>,
  );
}

export const messages = { fi, en };
