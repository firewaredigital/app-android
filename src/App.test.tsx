import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

const LIVE_URL = 'https://play.google.com/store/apps/details?id=deputada.leandre.dal.ponte';

const replaceSpy = vi.fn();
const originalLocation = window.location;

beforeEach(() => {
  replaceSpy.mockReset();
  // @ts-expect-error jsdom allows replacing window.location in tests
  delete window.location;
  // @ts-expect-error a minimal stub with replace() is enough for these tests
  window.location = { ...originalLocation, replace: replaceSpy };
});

afterEach(() => {
  cleanup();
  // @ts-expect-error restore the original jsdom location object
  window.location = originalLocation;
  delete (window as { APP_CONFIG?: unknown }).APP_CONFIG;
});

test('renders the pending state when STORE_URL is empty', () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { name: 'Estamos quase lá!' }),
  ).toBeInTheDocument();
  expect(screen.getByText('Em breve no Google Play')).toBeInTheDocument();
  expect(screen.getByRole('link')).toHaveAttribute('href', '#');
  expect(replaceSpy).not.toHaveBeenCalled();
});

test('sets the document title according to the pending state', () => {
  render(<App />);
  expect(document.title).toContain('Em breve no Google Play');
});

test('shows the coming-soon toast when the CTA is clicked in pending mode', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('link'));
  expect(screen.getByRole('status')).toHaveTextContent(
    'processo de publicação no Google Play',
  );
});

test('renders the live state with the store href when configured', () => {
  window.APP_CONFIG = { STORE_URL: LIVE_URL, AUTO_REDIRECT: false };
  render(<App />);
  expect(
    screen.getByRole('heading', { name: 'Tudo pronto para você!' }),
  ).toBeInTheDocument();
  expect(screen.getByText('Disponível no Google Play')).toBeInTheDocument();
  expect(screen.getByRole('link')).toHaveAttribute('href', LIVE_URL);
  expect(replaceSpy).not.toHaveBeenCalled();
});

test('auto-redirects to the store when enabled', () => {
  window.APP_CONFIG = {
    STORE_URL: LIVE_URL,
    AUTO_REDIRECT: true,
    AUTO_REDIRECT_DELAY_SECONDS: 0,
  };
  render(<App />);
  expect(replaceSpy).toHaveBeenCalledWith(LIVE_URL);
});

test('falls back to the Android glyph when the hero image fails to load', () => {
  const { container } = render(<App />);
  const image = container.querySelector('.icon-badge__img');
  expect(image).not.toBeNull();
  fireEvent.error(image as Element);
  expect(container.querySelector('.icon-badge__img')).toBeNull();
  expect(container.querySelector('.icon-badge__glyph')).not.toBeNull();
});

test('applies the APP_NAME from the runtime config', () => {
  window.APP_CONFIG = { APP_NAME: 'MeuApp' };
  render(<App />);
  expect(screen.getByText('MeuApp', { selector: 'strong' })).toBeInTheDocument();
  expect(document.title).toContain('MeuApp');
});
