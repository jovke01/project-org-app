import { dev } from '$app/env';
import { isValidAccessToken } from '#lib/server/access.ts';
import type { Handle } from '@sveltejs/kit/hooks';
import { env } from 'cloudflare:workers';

// Cloudflare Access handles the login. This check rejects any request that did not
// come through it, and fails closed when Access is not configured.
export const handle: Handle = async ({ event, resolve }) => {
  // Sub-requests are the server's own `fetch` calls while rendering a page. They carry
  // no Access header, and the outer request has already passed this check.
  if (dev || event.isSubRequest) return resolve(event);

  const { CF_ACCESS_TEAM_DOMAIN, CF_ACCESS_AUD } = env;
  if (!CF_ACCESS_TEAM_DOMAIN || !CF_ACCESS_AUD) {
    return new Response('Cloudflare Access is not configured', { status: 503 });
  }

  const token = event.request.headers.get('cf-access-jwt-assertion');
  if (token && (await isValidAccessToken(token, CF_ACCESS_TEAM_DOMAIN, CF_ACCESS_AUD))) {
    return resolve(event);
  }

  return new Response('Forbidden', { status: 403 });
};
