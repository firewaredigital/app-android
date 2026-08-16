/**
 * ==========================================================================
 *  GOOGLE PLAY LINK — CONFIGURATION
 *  STATUS: LIVE — the app is published and this page redirects to the store.
 * ==========================================================================
 *
 *  The page reads this file at load time and switches between two states:
 *
 *    - "live"    STORE_URL is a valid HTTPS URL (current state): the CTA
 *                opens the Google Play page and, with AUTO_REDIRECT enabled,
 *                visitors are sent there automatically.
 *    - "pending" STORE_URL is empty or invalid: the page falls back to the
 *                "coming soon" message and the CTA only shows a notice.
 *
 *  This file is served as-is (it is NOT bundled), so it can also be edited
 *  directly on any static host without rebuilding the project.
 */
window.APP_CONFIG = {
  // Name shown on the page and in the browser tab.
  APP_NAME: 'Leandre',

  // Official Google Play URL of the app. Google Play URLs are derived from
  // the applicationId of the React Native app: deputada.leandre.dal.ponte
  STORE_URL: 'https://play.google.com/store/apps/details?id=deputada.leandre.dal.ponte',

  // When true (and STORE_URL is filled) visitors are redirected
  // automatically on page load; the button remains as a fallback.
  AUTO_REDIRECT: true,

  // Delay, in seconds, before the automatic redirect (clamped to 0–30).
  AUTO_REDIRECT_DELAY_SECONDS: 1.5
};
