import { bindings, defineConfig } from 'cf/config';

export default defineConfig(() => ({
  worker: {
    name: 'devdeck',
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    env: {
      TURSO_DATABASE_URL: bindings.secret(),
      TURSO_AUTH_TOKEN: bindings.secret(),
      CF_ACCESS_TEAM_DOMAIN: bindings.secret(),
      CF_ACCESS_AUD: bindings.secret()
    },
    // Serve only on routes protected by Access: no per-version preview URLs.
    previewUrls: false
  }
}));
