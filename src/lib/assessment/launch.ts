/**
 * The assessment launch switch (contract §4, owner's launch step 5).
 *
 * While true (launched): sitemap lists /kartoitus, /en/assessment, /bot, /en/bot;
 * the CTA bands show on the home page and /ai-audit; the flow pages are indexable.
 * The report and unsubscribe pages stay noindex and out of the sitemap.
 * When false: none of that, and the flow page is noindex.
 * The pages themselves are reachable by URL either way.
 */
export const ASSESSMENT_LAUNCHED = true;
