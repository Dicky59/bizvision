import { expect, test } from "@playwright/test";

// No sideways scrolling on narrow phones. Long Finnish compounds in headings are
// the usual cause. Headless Chromium has no Finnish hyphenation dictionary, so
// this also proves the layout holds without hyphenation.
const PATHS = ["/", "/en", "/ai-audit", "/en/ai-audit", "/kartoitus", "/en/assessment", "/bot", "/en/bot"];
const WIDTHS = [320, 375];

for (const width of WIDTHS) {
  test.describe(`no horizontal overflow at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    for (const path of PATHS) {
      test(path, async ({ page }) => {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        const { scrollWidth, clientWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
      });
    }
  });
}
