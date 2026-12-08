import { defineConfig } from 'drizzle-kit';

try {
  process.loadEnvFile('.env');
} catch {
  // No .env file: use the local database.
}

const url = process.env.TURSO_DATABASE_URL || 'file:local.db';
const shared = { schema: './src/lib/server/db/schema.ts', out: './drizzle' };

// The `turso` dialect insists on an auth token, which a local file does not have.
export default defineConfig(
  url.startsWith('file:')
    ? { ...shared, dialect: 'sqlite', dbCredentials: { url } }
    : { ...shared, dialect: 'turso', dbCredentials: { url, authToken: process.env.TURSO_AUTH_TOKEN } }
);
