import { expect, test } from 'vitest';
import {
  clampDelaySeconds,
  isConfiguredUrl,
  isOfficialStoreHost,
  normalizeStoreUrl,
  resolveConfig,
} from './storeLink';

const REAL_PLAY_URL = 'https://play.google.com/store/apps/details?id=deputada.leandre.dal.ponte';

test('normalizeStoreUrl trims and keeps full HTTPS URLs', () => {
  expect(normalizeStoreUrl(`  ${REAL_PLAY_URL}  `)).toBe(REAL_PLAY_URL);
});

test('normalizeStoreUrl prepends https:// when the scheme is missing', () => {
  expect(
    normalizeStoreUrl('play.google.com/store/apps/details?id=deputada.leandre.dal.ponte'),
  ).toBe(REAL_PLAY_URL);
});

test('normalizeStoreUrl returns empty string for non-string or blank input', () => {
  expect(normalizeStoreUrl(undefined)).toBe('');
  expect(normalizeStoreUrl(null)).toBe('');
  expect(normalizeStoreUrl('   ')).toBe('');
});

test('isConfiguredUrl rejects empty and junk values', () => {
  expect(isConfiguredUrl('')).toBe(false);
  expect(isConfiguredUrl('#')).toBe(false);
  expect(isConfiguredUrl('not a url')).toBe(false);
});

test('isConfiguredUrl rejects non-HTTPS URLs', () => {
  expect(
    isConfiguredUrl('http://play.google.com/store/apps/details?id=deputada.leandre.dal.ponte'),
  ).toBe(false);
});

test('isConfiguredUrl rejects placeholder examples', () => {
  expect(
    isConfiguredUrl('https://play.google.com/store/apps/details?id=com.suaempresa.seuapp'),
  ).toBe(false);
});

test('isConfiguredUrl accepts the real Google Play URL of the app', () => {
  expect(isConfiguredUrl(REAL_PLAY_URL)).toBe(true);
});

test('isConfiguredUrl accepts a scheme-less Google Play URL', () => {
  expect(
    isConfiguredUrl('play.google.com/store/apps/details?id=deputada.leandre.dal.ponte'),
  ).toBe(true);
});

test('isOfficialStoreHost recognizes Google Play hosts and rejects others', () => {
  expect(isOfficialStoreHost(REAL_PLAY_URL)).toBe(true);
  expect(isOfficialStoreHost('https://market.android.com/details?id=x')).toBe(true);
  expect(isOfficialStoreHost('https://bit.ly/leandre-app')).toBe(false);
  expect(
    isOfficialStoreHost('https://apps.apple.com/br/app/leandre/id1234567890'),
  ).toBe(false);
});

test('clampDelaySeconds clamps and falls back correctly', () => {
  expect(clampDelaySeconds(undefined, 1.5)).toBe(1.5);
  expect(clampDelaySeconds(null, 1.5)).toBe(1.5);
  expect(clampDelaySeconds('abc', 1.5)).toBe(1.5);
  expect(clampDelaySeconds(-3, 1.5)).toBe(0);
  expect(clampDelaySeconds(999, 1.5)).toBe(30);
  expect(clampDelaySeconds(2, 1.5)).toBe(2);
  expect(clampDelaySeconds('2.5', 1.5)).toBe(2.5);
});

test('resolveConfig applies defaults for missing fields', () => {
  const resolved = resolveConfig(undefined);
  expect(resolved.APP_NAME).toBe('Leandre');
  expect(resolved.STORE_URL).toBe('');
  expect(resolved.AUTO_REDIRECT).toBe(true);
  expect(resolved.AUTO_REDIRECT_DELAY_SECONDS).toBe(1.5);
});

test('resolveConfig respects explicit values, including AUTO_REDIRECT=false', () => {
  const resolved = resolveConfig({
    APP_NAME: '  Meu App  ',
    STORE_URL: REAL_PLAY_URL,
    AUTO_REDIRECT: false,
    AUTO_REDIRECT_DELAY_SECONDS: 5,
  });
  expect(resolved.APP_NAME).toBe('Meu App');
  expect(resolved.STORE_URL).toBe(REAL_PLAY_URL);
  expect(resolved.AUTO_REDIRECT).toBe(false);
  expect(resolved.AUTO_REDIRECT_DELAY_SECONDS).toBe(5);
});
