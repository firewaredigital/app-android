/**
 * Provisional Google Play link page — runtime logic.
 *
 * Reads `window.APP_CONFIG` (see ../../config.js) and decides between two
 * states:
 *
 *   - "pending": STORE_URL is empty or invalid. The CTA shows a friendly
 *     "coming soon" toast instead of navigating.
 *   - "live": STORE_URL is a valid HTTPS address. The CTA navigates to the
 *     store and, when AUTO_REDIRECT is enabled, the page redirects every
 *     visitor automatically after a short countdown.
 *
 * The pure helpers are exported for the dependency-free Node test suite
 * (run with `node --test tests/app.test.js`); everything DOM-related only
 * runs in the browser.
 */
(function (global) {
  'use strict';

  var DEFAULTS = {
    APP_NAME: 'Leandre',
    STORE_URL: '',
    AUTO_REDIRECT: true,
    AUTO_REDIRECT_DELAY_SECONDS: 1.5
  };

  var MAX_REDIRECT_DELAY_SECONDS = 30;

  /** Hostnames that identify an official Google Play distribution page. */
  var OFFICIAL_STORE_HOSTS = [
    'play.google.com',
    'market.android.com'
  ];

  /** Tokens that mark a URL as an unfinished example, never a real link. */
  var PLACEHOLDER_TOKENS = [
    'id0000000000',
    'com.suaempresa.seuapp',
    'xxxxxxxxxx'
  ];

  /**
   * Trims the value and prepends "https://" when the scheme was omitted
   * (e.g. "play.google.com/store/apps/..." pasted straight from the browser
   * bar).
   */
  function normalizeStoreUrl(rawUrl) {
    if (typeof rawUrl !== 'string') {
      return '';
    }
    var trimmed = rawUrl.trim();
    if (trimmed === '') {
      return '';
    }
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    if (/^[a-z0-9.-]+\.[a-z]{2,}([/?#]|$)/i.test(trimmed)) {
      return 'https://' + trimmed;
    }
    return trimmed;
  }

  /**
   * A URL counts as configured when it normalizes to a parseable HTTPS
   * address and does not contain any placeholder token.
   */
  function isConfiguredUrl(rawUrl) {
    var normalized = normalizeStoreUrl(rawUrl);
    if (normalized === '') {
      return false;
    }
    var lowered = normalized.toLowerCase();
    for (var i = 0; i < PLACEHOLDER_TOKENS.length; i += 1) {
      if (lowered.indexOf(PLACEHOLDER_TOKENS[i]) !== -1) {
        return false;
      }
    }
    var parsed;
    try {
      parsed = new URL(normalized);
    } catch (error) {
      return false;
    }
    return parsed.protocol === 'https:';
  }

  /** True when the URL points at one of the official store hostnames. */
  function isOfficialStoreHost(rawUrl) {
    var normalized = normalizeStoreUrl(rawUrl);
    var parsed;
    try {
      parsed = new URL(normalized);
    } catch (error) {
      return false;
    }
    return OFFICIAL_STORE_HOSTS.indexOf(parsed.hostname.toLowerCase()) !== -1;
  }

  /** Clamps the auto-redirect delay to a sane 0–30 second window. */
  function clampDelaySeconds(value, fallbackSeconds) {
    if (value === null || value === undefined || value === '') {
      return fallbackSeconds;
    }
    var seconds = Number(value);
    if (!isFinite(seconds)) {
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
  function resolveConfig(userConfig) {
    var config = userConfig && typeof userConfig === 'object' ? userConfig : {};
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
        DEFAULTS.AUTO_REDIRECT_DELAY_SECONDS
      )
    };
  }

  var api = {
    DEFAULTS: DEFAULTS,
    OFFICIAL_STORE_HOSTS: OFFICIAL_STORE_HOSTS,
    PLACEHOLDER_TOKENS: PLACEHOLDER_TOKENS,
    normalizeStoreUrl: normalizeStoreUrl,
    isConfiguredUrl: isConfiguredUrl,
    isOfficialStoreHost: isOfficialStoreHost,
    clampDelaySeconds: clampDelaySeconds,
    resolveConfig: resolveConfig
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (global) {
    global.StoreLinkCore = api;
  }

  // Everything below only makes sense in a browser.
  if (typeof document === 'undefined') {
    return;
  }

  /** User-facing strings (page copy is Brazilian Portuguese by design). */
  var STRINGS = {
    titlePending: ' — Em breve no Google Play',
    titleLive: ' — Disponível no Google Play',
    comingSoonToast:
      'O app ainda está em processo de publicação no Google Play. ' +
      'Este link será ativado assim que ele for publicado. 🚀',
    redirectingIn: function (seconds) {
      return 'Redirecionando para o Google Play em ' + seconds + 's…';
    },
    redirectingNow: 'Redirecionando para o Google Play…'
  };

  var TOAST_VISIBLE_MS = 4200;
  var toastTimer = null;

  function showToast(message) {
    var toast = document.getElementById('toast');
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.classList.add('toast--visible');
    if (toastTimer !== null) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('toast--visible');
      toastTimer = null;
    }, TOAST_VISIBLE_MS);
  }

  function applyAppName(appName) {
    var nodes = document.querySelectorAll('[data-app-name]');
    for (var i = 0; i < nodes.length; i += 1) {
      nodes[i].textContent = appName;
    }
  }

  function applyYear() {
    var nodes = document.querySelectorAll('[data-year]');
    var year = String(new Date().getFullYear());
    for (var i = 0; i < nodes.length; i += 1) {
      nodes[i].textContent = year;
    }
  }

  function updateDocumentMeta(title) {
    document.title = title;
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', title);
    }
  }

  /**
   * Shows the platform glyph inside the hero badge when the real app icon
   * image is missing or fails to load (e.g. a partial deploy).
   */
  function setupHeroIconFallback() {
    var badge = document.getElementById('hero-icon');
    var image = document.getElementById('hero-icon-img');
    if (!badge || !image) {
      return;
    }
    function useFallback() {
      badge.classList.add('icon-badge--fallback');
    }
    if (image.complete && image.naturalWidth === 0) {
      // The image had already failed before this script executed.
      useFallback();
    } else {
      image.addEventListener('error', useFallback);
    }
  }

  function startAutoRedirect(url, delaySeconds) {
    var hint = document.getElementById('redirect-hint');
    if (!hint) {
      window.location.replace(url);
      return;
    }
    hint.hidden = false;
    var deadline = Date.now() + delaySeconds * 1000;

    function tick() {
      var remainingMs = deadline - Date.now();
      if (remainingMs <= 0) {
        hint.textContent = STRINGS.redirectingNow;
        window.location.replace(url);
        return;
      }
      hint.textContent = STRINGS.redirectingIn(Math.ceil(remainingMs / 1000));
      window.setTimeout(tick, 200);
    }

    tick();
  }

  function init() {
    var config = resolveConfig(global.APP_CONFIG);
    var configured = isConfiguredUrl(config.STORE_URL);
    var storeUrl = configured ? normalizeStoreUrl(config.STORE_URL) : '';

    document.body.setAttribute('data-state', configured ? 'live' : 'pending');
    applyAppName(config.APP_NAME);
    applyYear();
    setupHeroIconFallback();
    updateDocumentMeta(
      config.APP_NAME + (configured ? STRINGS.titleLive : STRINGS.titlePending)
    );

    var cta = document.getElementById('store-cta');
    if (!cta) {
      return;
    }

    if (configured) {
      cta.setAttribute('href', storeUrl);
      if (!isOfficialStoreHost(storeUrl)) {
        // Not fatal: short links / marketing redirects are allowed on purpose.
        console.warn(
          '[store-link] STORE_URL does not point to an official Google Play host:',
          storeUrl
        );
      }
      if (config.AUTO_REDIRECT) {
        startAutoRedirect(storeUrl, config.AUTO_REDIRECT_DELAY_SECONDS);
      }
    } else {
      if (typeof config.STORE_URL === 'string' && config.STORE_URL.trim() !== '') {
        console.warn(
          '[store-link] STORE_URL is set but invalid or still a placeholder; ' +
            'keeping "coming soon" mode:',
          config.STORE_URL
        );
      }
      cta.addEventListener('click', function (event) {
        event.preventDefault();
        showToast(STRINGS.comingSoonToast);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(
  typeof window !== 'undefined'
    ? window
    : typeof globalThis !== 'undefined'
      ? globalThis
      : null
);
