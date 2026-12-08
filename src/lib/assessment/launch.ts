/**
 * The assessment launch switch (contract §4, owner's launch step 5).
 *
 * While false: no sitemap entries for /kartoitus, /en/assessment, /bot, /en/bot;
 * no CTA bands on the home page or /ai-audit; the flow page is noindex.
 * The pages themselves are deployed and reachable by URL either way.
 *
 * Launch = flip this to true (one-line change).
 */
export const ASSESSMENT_LAUNCHED = false;
