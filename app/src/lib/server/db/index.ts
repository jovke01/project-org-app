import { createClient as createWebClient } from '@libsql/client/web';
import { drizzle } from 'drizzle-orm/libsql/web';
import * as schema from './schema.ts';

type Env = Record<string, string | undefined>;

export async function createDb(env: Env) {
  const url = env.TURSO_DATABASE_URL;
  if (!url) throw new Error('TURSO_DATABASE_URL is not set');

  // The web client speaks HTTP only. A local `file:` database needs the Node client,
  // which has a native binary Vite cannot bundle, so Node loads it directly.
  // Vite removes this branch from the production build.
  if (import.meta.env.DEV && url.startsWith('file:')) {
    const { createRequire } = process.getBuiltinModule('node:module');
    const require = createRequire(`${process.cwd()}/package.json`);
    const { createClient } = require('@libsql/client') as typeof import('@libsql/client');
    return drizzle(createClient({ url }), { schema });
  }

  return drizzle(createWebClient({ url, authToken: env.TURSO_AUTH_TOKEN }), { schema });
}

export type Db = Awaited<ReturnType<typeof createDb>>;
