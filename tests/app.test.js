'use strict';

/**
 * Dependency-free test suite for the pure helpers in assets/js/app.js.
 * Run with:  node --test tests/app.test.js
 */

const test = require('node:test');
const assert = require('node:assert/strict');

const core = require('../assets/js/app.js');

const REAL_PLAY_URL = 'https://play.google.com/store/apps/details?id=br.com.leandre.app';

test('normalizeStoreUrl trims and keeps full HTTPS URLs', () => {
  assert.equal(core.normalizeStoreUrl('  ' + REAL_PLAY_URL + '  '), REAL_PLAY_URL);
});

test('normalizeStoreUrl prepends https:// when the scheme is missing', () => {
  assert.equal(
    core.normalizeStoreUrl('play.google.com/store/apps/details?id=br.com.leandre.app'),
    REAL_PLAY_URL
  );
});

test('normalizeStoreUrl returns empty string for non-string or blank input', () => {
  assert.equal(core.normalizeStoreUrl(undefined), '');
  assert.equal(core.normalizeStoreUrl(null), '');
  assert.equal(core.normalizeStoreUrl('   '), '');
});

test('isConfiguredUrl rejects empty and junk values', () => {
  assert.equal(core.isConfiguredUrl(''), false);
  assert.equal(core.isConfiguredUrl('#'), false);
  assert.equal(core.isConfiguredUrl('not a url'), false);
});

test('isConfiguredUrl rejects non-HTTPS URLs', () => {
  assert.equal(
    core.isConfiguredUrl('http://play.google.com/store/apps/details?id=br.com.leandre.app'),
    false
  );
});

test('isConfiguredUrl rejects placeholder examples', () => {
  assert.equal(
    core.isConfiguredUrl('https://play.google.com/store/apps/details?id=com.suaempresa.seuapp'),
    false
  );
});

test('isConfiguredUrl accepts the real Google Play URL of the app', () => {
  assert.equal(core.isConfiguredUrl(REAL_PLAY_URL), true);
});

test('isConfiguredUrl accepts a scheme-less Google Play URL', () => {
  assert.equal(
    core.isConfiguredUrl('play.google.com/store/apps/details?id=br.com.leandre.app'),
    true
  );
});

test('isOfficialStoreHost recognizes Google Play hosts and rejects others', () => {
  assert.equal(core.isOfficialStoreHost(REAL_PLAY_URL), true);
  assert.equal(core.isOfficialStoreHost('https://market.android.com/details?id=x'), true);
  assert.equal(core.isOfficialStoreHost('https://bit.ly/leandre-app'), false);
  assert.equal(
    core.isOfficialStoreHost('https://apps.apple.com/br/app/leandre/id1234567890'),
    false
  );
});

test('clampDelaySeconds clamps and falls back correctly', () => {
  assert.equal(core.clampDelaySeconds(undefined, 1.5), 1.5);
  assert.equal(core.clampDelaySeconds(null, 1.5), 1.5);
  assert.equal(core.clampDelaySeconds('abc', 1.5), 1.5);
  assert.equal(core.clampDelaySeconds(-3, 1.5), 0);
  assert.equal(core.clampDelaySeconds(999, 1.5), 30);
  assert.equal(core.clampDelaySeconds(2, 1.5), 2);
  assert.equal(core.clampDelaySeconds('2.5', 1.5), 2.5);
});

test('resolveConfig applies defaults for missing fields', () => {
  const resolved = core.resolveConfig(undefined);
  assert.equal(resolved.APP_NAME, 'Leandre');
  assert.equal(resolved.STORE_URL, '');
  assert.equal(resolved.AUTO_REDIRECT, true);
  assert.equal(resolved.AUTO_REDIRECT_DELAY_SECONDS, 1.5);
});

test('resolveConfig respects explicit values, including AUTO_REDIRECT=false', () => {
  const resolved = core.resolveConfig({
    APP_NAME: '  Meu App  ',
    STORE_URL: REAL_PLAY_URL,
    AUTO_REDIRECT: false,
    AUTO_REDIRECT_DELAY_SECONDS: 5
  });
  assert.equal(resolved.APP_NAME, 'Meu App');
  assert.equal(resolved.STORE_URL, REAL_PLAY_URL);
  assert.equal(resolved.AUTO_REDIRECT, false);
  assert.equal(resolved.AUTO_REDIRECT_DELAY_SECONDS, 5);
});
