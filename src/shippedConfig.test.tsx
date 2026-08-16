import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import App from './App';
import {
  isConfiguredUrl,
  isOfficialStoreHost,
  normalizeStoreUrl,
  resolveConfig,
} from './lib/storeLink';

/**
 * Guards the config that is actually shipped (public/config.js), not a mock.
 * These tests fail if the store URL is ever emptied, broken, or pointed at a
 * non-Google host — i.e. if the CTA would stop reaching Google Play.
 */

// Resolved from the Vitest root (the project directory), because in the
// jsdom environment import.meta.url is an http:// URL, not a file:// one.
const CONFIG_PATH = resolve(process.cwd(), 'public/config.js');
const EXPECTED_URL =
  'https://play.google.com/store/apps/details?id=deputada.leandre.dal.ponte';

/** Evaluates public/config.js exactly as the browser would. */
function loadShippedConfig(): unknown {
  const source = readFileSync(CONFIG_PATH, 'utf8');
  const target: { APP_CONFIG?: unknown } = {};
  new Function('window', source)(target);
  return target.APP_CONFIG;
}

let shippedConfig: unknown;

beforeAll(() => {
  shippedConfig = loadShippedConfig();
});

afterEach(() => {
  cleanup();
  delete (window as { APP_CONFIG?: unknown }).APP_CONFIG;
});

test('public/config.js defines the Google Play URL of the published app', () => {
  const resolved = resolveConfig(shippedConfig);
  expect(resolved.STORE_URL).toBe(EXPECTED_URL);
  expect(resolved.APP_NAME).toBe('Leandre');
});

test('the shipped store URL is valid, HTTPS and hosted by Google Play', () => {
  const resolved = resolveConfig(shippedConfig);
  expect(isConfiguredUrl(resolved.STORE_URL)).toBe(true);
  expect(isOfficialStoreHost(resolved.STORE_URL)).toBe(true);
  expect(normalizeStoreUrl(resolved.STORE_URL).startsWith('https://')).toBe(true);
});

test('the shipped URL carries the applicationId of the Android app', () => {
  const resolved = resolveConfig(shippedConfig);
  const packageId = new URL(resolved.STORE_URL).searchParams.get('id');
  expect(packageId).toBe('deputada.leandre.dal.ponte');
});

test('the CTA links to Google Play when the shipped config is used', () => {
  // Auto-redirect is stubbed out so the rendered CTA can be inspected.
  const replaceSpy = vi.fn();
  const originalLocation = window.location;
  // @ts-expect-error jsdom allows replacing window.location in tests
  delete window.location;
  // @ts-expect-error a minimal stub with replace() is enough here
  window.location = { ...originalLocation, replace: replaceSpy };

  window.APP_CONFIG = { ...(shippedConfig as object), AUTO_REDIRECT: false };
  render(<App />);

  const cta = screen.getByRole('link');
  expect(cta).toHaveAttribute('href', EXPECTED_URL);
  expect(cta).toHaveTextContent('Google Play');
  expect(screen.getByText('Disponível no Google Play')).toBeInTheDocument();

  // @ts-expect-error restore the original jsdom location object
  window.location = originalLocation;
});

test('the shipped config sends visitors to Google Play automatically', () => {
  const replaceSpy = vi.fn();
  const originalLocation = window.location;
  // @ts-expect-error jsdom allows replacing window.location in tests
  delete window.location;
  // @ts-expect-error a minimal stub with replace() is enough here
  window.location = { ...originalLocation, replace: replaceSpy };

  window.APP_CONFIG = { ...(shippedConfig as object), AUTO_REDIRECT_DELAY_SECONDS: 0 };
  render(<App />);

  expect(replaceSpy).toHaveBeenCalledWith(EXPECTED_URL);

  // @ts-expect-error restore the original jsdom location object
  window.location = originalLocation;
});
