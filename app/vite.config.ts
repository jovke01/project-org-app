import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

// The Cloudflare adapter does not read `.env` from the project root by itself.
// Load it here and let local `vite dev` and `vite preview` pass it to the Worker.
try {
  process.loadEnvFile('.env');
  process.env.CLOUDFLARE_INCLUDE_PROCESS_ENV ??= 'true';
} catch {
  // No .env file, for example in CI.
}

export default defineConfig({
  plugins: [sveltekit({ adapter: adapter(), preprocess: vitePreprocess() })]
});
