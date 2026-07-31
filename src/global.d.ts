export {};

declare global {
  interface Window {
    /**
     * Runtime configuration injected by public/config.js (loaded in
     * index.html before the React bundle). Typed as unknown on purpose:
     * the file is hand-edited on launch day, so every field is validated
     * defensively by resolveConfig().
     */
    APP_CONFIG?: unknown;
  }
}
