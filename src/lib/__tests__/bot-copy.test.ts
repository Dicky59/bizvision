import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import fi from "@/messages/fi.json";
import en from "@/messages/en.json";

// The bot page text is approved verbatim (A6 contract §4.6). Keep the message
// files locked to the contract's quoted blocks.
const contract = fs.readFileSync(path.resolve(__dirname, "../../../docs/a6-api-contract.md"), "utf8").replace(/\r/g, "");
const section = contract.slice(contract.indexOf("### 4.6"), contract.indexOf("## 5."));

function block(lang: "fi" | "en"): string {
  const start = section.indexOf(`**${lang}**`);
  const end = lang === "fi" ? section.indexOf("**en**") : section.length;
  return section
    .slice(start, end)
    .split("\n")
    .filter((l) => l.startsWith(">"))
    .map((l) => l.replace(/^>\s?/, "").replace(/^#+\s|^-\s/, "").trim())
    .join(" ")
    .replace(/\s+/g, " ");
}

describe("bot page copy (§4.6)", () => {
  for (const [lang, m] of [["fi", fi], ["en", en]] as const) {
    it(`${lang}: every string appears verbatim in the contract`, () => {
      const text = block(lang);
      const strings = [
        m.Bot.heading,
        m.Bot.intro,
        ...m.Bot.what,
        m.Bot.whatHeading,
        m.Bot.blockHeading,
        m.Bot.blockIntro,
        m.Bot.blockAfter,
        m.Bot.contactHeading,
        `${m.Bot.contactLabel} info@bizvision.fi`,
      ];
      for (const s of strings) expect(text, s).toContain(s);
      expect(text).toContain("User-agent: BizVisionBot Disallow: /");
    });
  }
});
