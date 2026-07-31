/**
 * ==========================================================================
 *  PROVISIONAL GOOGLE PLAY LINK — CONFIGURATION
 *  This is the ONLY file you need to edit when the app is published.
 * ==========================================================================
 *
 *  How to activate the real link:
 *
 *  1. Publish the app on Google Play (package: br.com.leandre.app).
 *  2. The final URL is already known — Google Play URLs are derived from
 *     the applicationId. As soon as the app is live, paste it below:
 *
 *        STORE_URL: 'https://play.google.com/store/apps/details?id=br.com.leandre.app',
 *
 *  3. Commit and push (the host rebuilds automatically), or re-upload the
 *     built site. Done — the page immediately switches to "live" mode and
 *     starts sending every visitor to Google Play.
 *
 *  IMPORTANT: do not fill STORE_URL before the app is actually live on
 *  Google Play — the URL only starts working after publication.
 *
 *  While STORE_URL is empty the page stays in "coming soon" mode: the CTA
 *  shows a friendly notice instead of navigating.
 *
 *  This file is served as-is (it is NOT bundled), so it can also be edited
 *  directly on any static host without rebuilding the project.
 */
window.APP_CONFIG = {
  // Name shown on the page and in the browser tab.
  APP_NAME: 'Leandre',

  // Official Google Play URL. Keep '' until the app is published.
  // Final URL (derived from the applicationId of the React Native app):
  //   https://play.google.com/store/apps/details?id=br.com.leandre.app
  STORE_URL: '',

  // When true (and STORE_URL is filled) visitors are redirected
  // automatically on page load; the button remains as a fallback.
  AUTO_REDIRECT: true,

  // Delay, in seconds, before the automatic redirect (clamped to 0–30).
  AUTO_REDIRECT_DELAY_SECONDS: 1.5
};
