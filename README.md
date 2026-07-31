# Provisional Google Play Link — Leandre (Android)

A tiny, dependency-free static website that serves as the **provisional Google
Play link** for the Leandre app while it is still being published. Share this
page's URL wherever the "Get it on Google Play" link is required; once the app
is live, flip one line of configuration and the same URL starts redirecting
every visitor to the real Google Play page.

## How it works

The page has two states, decided at load time by `assets/js/app.js`:

| State     | Condition                        | Behavior                                                                  |
| --------- | -------------------------------- | ------------------------------------------------------------------------- |
| `pending` | `STORE_URL` empty or invalid     | Shows the "coming soon" message; the CTA shows a toast instead of a link.  |
| `live`    | `STORE_URL` is a valid HTTPS URL | CTA navigates to the store; optional automatic redirect on page load.      |

Invalid values (non-HTTPS, unparsable, or containing placeholder tokens such as
`com.suaempresa.seuapp`) are treated as *not configured*, so a half-edited
config can never send visitors to a broken destination.

## Activating the real link (the only step you will ever need)

The final URL is **already known**, because Google Play URLs are derived from
the app's `applicationId` (`br.com.leandre.app`):

```
https://play.google.com/store/apps/details?id=br.com.leandre.app
```

1. Wait until the app is actually live on Google Play (the URL above only
   starts working after publication).
2. Edit [`config.js`](config.js) and fill in:

   ```js
   STORE_URL: 'https://play.google.com/store/apps/details?id=br.com.leandre.app',
   ```

3. Redeploy the folder (or just re-upload `config.js`). The page immediately
   switches to `live` mode.

Optional settings in the same file:

- `AUTO_REDIRECT` (default `true`): redirect visitors automatically on load,
  keeping the button as a fallback.
- `AUTO_REDIRECT_DELAY_SECONDS` (default `1.5`, clamped to 0–30).
- `APP_NAME` (default `'Leandre'`): shown on the page and in the browser tab.

## Project structure

```
android/
├── index.html              # Page markup (pt-BR copy, both states embedded)
├── config.js               # THE file to edit at launch (STORE_URL etc.)
├── assets/
│   ├── css/styles.css      # Responsive styles, light/dark, reduced motion
│   ├── js/app.js           # State machine, CTA wiring, auto-redirect, toast
│   └── img/
│       ├── favicon.svg          # Brand favicon (purple + Android glyph)
│       ├── app-icon.jpg         # Real app icon, 320 px hero image
│       ├── apple-touch-icon.png # 180 px home-screen icon (iOS visitors)
│       └── og-image.jpg         # 512 px WhatsApp/Facebook link preview
├── tests/
│   └── app.test.js         # Node built-in test runner suite (no deps)
└── README.md
```

## Local preview

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

To preview the `live` state before launch, temporarily set any valid URL in
`config.js`, e.g. `https://play.google.com/store/apps/details?id=com.whatsapp`.

## Tests

```bash
node --test tests/app.test.js
```

The suite covers URL normalization, HTTPS enforcement, placeholder rejection,
official-host detection, delay clamping and config resolution.

## Deploying

This is a plain static site — any static host works with zero build step:

- **Netlify**: drag & drop the `android/` folder (Deploys → "Deploy manually").
- **Vercel**: `vercel deploy` inside the folder, framework preset "Other".
- **GitHub Pages / Cloudflare Pages / cPanel**: upload the folder contents.

Serve it at its own domain or subdomain (e.g. `android.suacampanha.com.br`) so
the provisional URL you share never has to change.

After deploying, optionally replace the relative `og:image` path in
`index.html` with the absolute URL of your domain (see the comment there) for
maximum link-preview compatibility across crawlers.

## Features

- 100% static, zero dependencies, single-request-light.
- Real app icon in the hero (320 px JPEG, ~14 KB) with automatic fallback to
  the Android glyph if the image ever goes missing.
- WhatsApp/Facebook link previews via `og:image` (512 px, ~29 KB) and a
  home-screen icon via `apple-touch-icon` (180 px) for iOS visitors.
- Responsive from 320 px phones to desktop; safe-area aware.
- Automatic light/dark theme following the visitor's system preference.
- Brand palette from the Leandre app (`#6b03d5` / `#0f081f`).
- Accessible: semantic landmarks, `aria-live` toast, visible focus ring,
  `prefers-reduced-motion` support, 48 px+ touch targets.
- Defensive config parsing — broken values never produce broken redirects.
