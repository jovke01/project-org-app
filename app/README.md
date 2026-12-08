# devdeck

## Run locally

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run dev
```

## Deploy (Turso and Cloudflare Workers)

`cloudflare.config.ts` and the `cf` command are release candidates. Check Cloudflare's
documentation if a command here has changed. Node 22.17 or newer is required.

1. Create the database: `turso db create devdeck`
2. Get its URL and a token: `turso db show devdeck --url` and `turso db tokens create devdeck`
3. Create `.env.production` (ignored by git) with the four names from `.env.example`.
   Fill in the Turso values. Set both `CF_ACCESS_*` values to `pending` for now.
4. Create the tables: `npm run db:migrate:prod`
5. Log in: `npx cf auth login`
6. First deploy: `npm run deploy -- --secrets-file .env.production`
7. Set up Cloudflare Access (below).

Later deploys only need `npm run deploy`.

## Cloudflare Access

Dashboard labels can differ from the ones written here.

1. In Zero Trust, choose a team name. Your team domain is `<team>.cloudflareaccess.com`.
2. Protect the Worker's hostname (its `workers.dev` address or your own domain) with a
   self-hosted Access application.
3. Add an Allow policy that includes only your email address.
4. Copy the Application Audience (AUD) tag.
5. Put the real `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD` values in `.env.production`
   and run `npm run deploy -- --secrets-file .env.production` again.

Until the values are correct, the app refuses server requests (403 or 503). If you add
a second hostname, protect it too and add its AUD tag, separated by a comma. Preview
URLs are turned off in `cloudflare.config.ts`.

## Change the schema

Edit `src/lib/server/db/schema.ts`, then run `npm run db:generate` and `npm run db:migrate`.
