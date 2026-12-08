import { api } from '#lib/server/api.ts';
import { env } from 'cloudflare:workers';
import type { RequestHandler } from './$types';

export const fallback: RequestHandler = ({ request }) => api.fetch(request, env);
