/**
 * Central constants for the provisional Google Play link page.
 * Defaults mirror public/config.js; user-facing strings are Brazilian
 * Portuguese by design (code and comments stay in English).
 */

export const DEFAULTS = {
  APP_NAME: 'Leandre',
  STORE_URL: '',
  AUTO_REDIRECT: true,
  AUTO_REDIRECT_DELAY_SECONDS: 1.5,
} as const;

export const MAX_REDIRECT_DELAY_SECONDS = 30;

/** Hostnames that identify an official Google Play distribution page. */
export const OFFICIAL_STORE_HOSTS: readonly string[] = [
  'play.google.com',
  'market.android.com',
];

/** Tokens that mark a URL as an unfinished example, never a real link. */
export const PLACEHOLDER_TOKENS: readonly string[] = [
  'id0000000000',
  'com.suaempresa.seuapp',
  'xxxxxxxxxx',
];

export const TOAST_VISIBLE_MS = 4200;

/** User-facing strings. */
export const STRINGS = {
  titlePending: ' — Em breve no Google Play',
  titleLive: ' — Disponível no Google Play',
  comingSoonToast:
    'O app ainda está em processo de publicação no Google Play. ' +
    'Este link será ativado assim que ele for publicado. 🚀',
  redirectingIn: (seconds: number): string =>
    `Redirecionando para o Google Play em ${seconds}s…`,
  redirectingNow: 'Redirecionando para o Google Play…',
} as const;
