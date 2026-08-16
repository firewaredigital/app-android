# Google Play Link — Leandre (Android)

A small **React + Vite + TypeScript** single-page site that acts as the
**Google Play link** for the Leandre app. Share this page's URL wherever the
"Get it on Google Play" link is required.

> **Status: LIVE.** The app is published (applicationId
> `deputada.leandre.dal.ponte`) and the page points at its store listing:
> <https://play.google.com/store/apps/details?id=deputada.leandre.dal.ponte>
> The CTA opens Google Play and, because `AUTO_REDIRECT` is enabled, visitors
> are sent there automatically ~1.5 s after the page loads.

## How it works

The page has two states, decided at load time from the runtime config:

| State     | Condition                        | Behavior                                                                  |
| --------- | -------------------------------- | ------------------------------------------------------------------------- |
| `pending` | `STORE_URL` empty or invalid     | Shows the "coming soon" message; the CTA shows a toast instead of a link.  |
| `live`    | `STORE_URL` is a valid HTTPS URL | CTA navigates to the store; optional automatic redirect on page load.      |

The config lives in [`public/config.js`](public/config.js) and is loaded as a
plain script **before** the React bundle (`window.APP_CONFIG`). It is served
as-is — never bundled — so it can even be edited directly on the host without
rebuilding. Invalid values (non-HTTPS, unparsable, or containing placeholder
tokens such as `com.suaempresa.seuapp`) are treated as *not configured*, so a
half-edited config can never send visitors to a broken destination.

## Changing the store link or the redirect behavior

Everything lives in [`public/config.js`](public/config.js) — edit it, commit
and push, and Vercel redeploys automatically:

```js
// current, live — Google Play URLs are derived from the applicationId
STORE_URL: 'https://play.google.com/store/apps/details?id=deputada.leandre.dal.ponte',
AUTO_REDIRECT: true,             // false = visitors stay on the page
AUTO_REDIRECT_DELAY_SECONDS: 1.5 // clamped to 0–30
APP_NAME: 'Leandre',             // shown on the page and in the tab
```

Setting `AUTO_REDIRECT: false` keeps visitors on the landing page, where the
CTA still opens Google Play on click.

The store URL is covered by regression tests
([`src/shippedConfig.test.tsx`](src/shippedConfig.test.tsx)): if it is ever
emptied, broken, pointed at a non-Google host, or made to carry a different
`applicationId`, `npm test` fails.

## Project structure

```
android/
├── index.html                  # Vite entry: meta/OG tags, loads config.js + bundle
├── public/                     # Served as-is at the site root
│   ├── config.js               # THE store-link file (window.APP_CONFIG)
│   ├── favicon.svg             # Brand favicon (purple + Android glyph)
│   ├── app-icon.jpg            # Real app icon, 320 px hero image
│   ├── apple-touch-icon.png    # 180 px home-screen icon (iOS visitors)
│   └── og-image.jpg            # 512 px WhatsApp/Facebook link preview
├── src/
│   ├── main.tsx                # React entry point
│   ├── App.tsx                 # Page composition + state decision
│   ├── styles.css              # Responsive styles, light/dark, reduced motion
│   ├── config/defaults.ts      # Defaults, official hosts, pt-BR strings
│   ├── lib/storeLink.ts        # Pure, typed URL/config helpers
│   ├── lib/storeLink.test.ts   # Unit tests (Vitest)
│   ├── App.test.tsx            # Component tests (Testing Library + jsdom)
│   ├── shippedConfig.test.tsx  # Regression tests on the real public/config.js
│   ├── hooks/
│   │   ├── useAutoRedirect.ts  # Countdown + location.replace()
│   │   └── useToast.ts         # Re-triggerable aria-live toast state
│   └── components/
│       ├── HeroIcon.tsx        # App icon with Android-glyph fallback
│       ├── StatusPill.tsx      # "Em breve" / "Disponível" pill
│       ├── StoreCta.tsx        # Store-badge CTA (multicolor Play triangle)
│       ├── RedirectHint.tsx    # Redirect countdown hint
│       ├── Toast.tsx           # role=status toast
│       ├── Footer.tsx
│       └── glyphs/
│           ├── AndroidGlyph.tsx
│           └── PlayGlyph.tsx
├── vite.config.ts              # Vite + Vitest config (base './')
├── tsconfig.json
├── eslint.config.js
└── package.json
```

## Commands

```bash
npm install        # once
npm run dev        # local dev server (http://localhost:5173)
npm test           # Vitest: unit + component suites
npm run lint       # ESLint (typescript-eslint + react-hooks)
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
```

**Node ≥ 22.12 is required to run `npm test`.** jsdom (via `cssstyle` →
`@asamuzakjp/css-color`) `require()`s an ES module, which older runtimes
reject with `ERR_REQUIRE_ESM`; support for that landed in Node 22.12. Older
versions such as 22.4 fail before any test executes. `npm run build` and the
Vercel deploy are unaffected — they do not load jsdom.

## Deploying

**Vercel (recommended):** import the repo and accept the auto-detected
**Vite** preset — Build Command `npm run build`, Output Directory `dist`,
Install Command `npm install`. Every push to `main` redeploys production.

Any other static host works by uploading the `dist/` folder produced by
`npm run build`. Note: GitHub Pages now requires a build step (via GitHub
Actions) — serving the raw branch no longer works since the source is
TypeScript/JSX.

After deploying, optionally replace the relative `og:image` path in
`index.html` with the absolute URL of your domain (see the comment there) for
maximum link-preview compatibility across crawlers.

## Features

- React 19 + Vite + TypeScript (strict), zero runtime dependencies beyond
  React itself; `base: './'` keeps the build portable to sub-path hosting.
- Runtime configuration via `public/config.js` — the launch-day contract is
  identical to the original static version of this page.
- Real app icon in the hero (320 px JPEG, ~14 KB) with automatic fallback to
  the Android glyph if the image ever goes missing.
- WhatsApp/Facebook link previews via `og:image` (512 px, ~29 KB) and a
  home-screen icon via `apple-touch-icon` (180 px) for iOS visitors.
- Responsive from 320 px phones to desktop; safe-area aware; automatic
  light/dark theme; `prefers-reduced-motion` support.
- Accessible: semantic landmarks, `aria-live` toast, visible focus ring,
  48 px+ touch targets.
- Tested: pure-logic unit suite + component tests (pending/live rendering,
  toast, auto-redirect, hero fallback, APP_NAME propagation).
