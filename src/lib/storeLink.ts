/**
 * Pure helpers for the provisional store-link page.
 *
 * All functions accept `unknown` input on purpose: the runtime config
 * (public/config.js) is hand-edited on launch day, so nothing about its
 * shape can be trusted. Broken values must always degrade to the safe
 * "pending" state — never to a broken redirect.
 */

import {
  DEFAULTS,
  MAX_REDIRECT_DELAY_SECONDS,
  OFFICIAL_STORE_HOSTS,
  PLACEHOLDER_TOKENS,
} from '../config/defaults';

export interface ResolvedConfig {
  APP_NAME: string;
  STORE_URL: string;
  AUTO_REDIRECT: boolean;
  AUTO_REDIRECT_DELAY_SECONDS: number;
}

/**
 * Trims the value and prepends "https://" when the scheme was omitted
 * (e.g. "play.google.com/store/apps/..." pasted straight from the browser
 * bar).
 */
export function normalizeStoreUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string') {
    return '';
  }
  const trimmed = rawUrl.trim();
  if (trimmed === '') {
    return '';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}([/?#]|$)/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

/**
 * A URL counts as configured when it normalizes to a parseable HTTPS
 * address and does not contain any placeholder token.
 */
export function isConfiguredUrl(rawUrl: unknown): boolean {
  const normalized = normalizeStoreUrl(rawUrl);
  if (normalized === '') {
    return false;
  }
  const lowered = normalized.toLowerCase();
  if (PLACEHOLDER_TOKENS.some((token) => lowered.includes(token))) {
    return false;
  }
  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return false;
  }
  return parsed.protocol === 'https:';
}

/** True when the URL points at one of the official store hostnames. */
export function isOfficialStoreHost(rawUrl: unknown): boolean {
  const normalized = normalizeStoreUrl(rawUrl);
  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return false;
  }
  return OFFICIAL_STORE_HOSTS.includes(parsed.hostname.toLowerCase());
}

/** Clamps the auto-redirect delay to a sane 0–30 second window. */
export function clampDelaySeconds(value: unknown, fallbackSeconds: number): number {
  if (value === null || value === undefined || value === '') {
    return fallbackSeconds;
  }
  const seconds = Number(value);
  if (!Number.isFinite(seconds)) {
    return fallbackSeconds;
  }
  if (seconds < 0) {
    return 0;
  }
  if (seconds > MAX_REDIRECT_DELAY_SECONDS) {
    return MAX_REDIRECT_DELAY_SECONDS;
  }
  return seconds;
}

/** Merges the user configuration over the defaults, defensively. */
export function resolveConfig(userConfig: unknown): ResolvedConfig {
  const config =
    userConfig !== null && typeof userConfig === 'object'
      ? (userConfig as Record<string, unknown>)
      : {};
  return {
    APP_NAME:
      typeof config.APP_NAME === 'string' && config.APP_NAME.trim() !== ''
        ? config.APP_NAME.trim()
        : DEFAULTS.APP_NAME,
    STORE_URL:
      typeof config.STORE_URL === 'string' ? config.STORE_URL : DEFAULTS.STORE_URL,
    AUTO_REDIRECT:
      config.AUTO_REDIRECT === undefined
        ? DEFAULTS.AUTO_REDIRECT
        : Boolean(config.AUTO_REDIRECT),
    AUTO_REDIRECT_DELAY_SECONDS: clampDelaySeconds(
      config.AUTO_REDIRECT_DELAY_SECONDS,
      DEFAULTS.AUTO_REDIRECT_DELAY_SECONDS,
    ),
  };
}
