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

Cloudflare changes its dashboard often, so labels can differ from the ones written here.
A "Git repository not connected" notice on the Worker is expected: you deploy from your
computer.

1. Open **Workers & Pages**, your `devdeck` Worker, then the **Access** tab.
2. Start the Zero Trust setup if offered. Choose a team name and the Free plan.
   Cloudflare may ask for a payment method.
3. Turn on Access for the Worker's address (its `workers.dev` address or your own domain).
4. In the application's policy, use the action **Allow** with an **Include** rule of type
   **Emails**, containing only your email address. With "Sign in with Cloudflare", that
   must be the email of your Cloudflare account. Enable **One-time PIN** as a login method
   if you want to receive a code by email instead.
5. Copy two values:
   - **Team domain**: `<team-name>.cloudflareaccess.com`, found in the Zero Trust settings.
     Write it without `https://`.
   - **Application Audience (AUD) tag**: shown for the Access application, under
     **Zero Trust** if the Worker's tab does not show it.
6. Replace both `pending` values in `.env.production` with them.
7. Deploy again: `npm run deploy -- --secrets-file .env.production`. Saving the file
   alone does not change the live app.

Open the app and create a project to confirm that login and the database both work.

If you add a second hostname, protect it too and add its AUD tag, separated by a comma.
Preview URLs are turned off in `cloudflare.config.ts`.

### Troubleshooting

| What you see | Likely cause |
| --- | --- |
| Cloudflare says your account has no access | The policy does not include the email you signed in with, or is not attached to the application. Check the Access logs. |
| `Forbidden` (403) after logging in | `CF_ACCESS_TEAM_DOMAIN` or `CF_ACCESS_AUD` is wrong, or you did not deploy again after changing them. |
| `Cloudflare Access is not configured` (503) | One of the two values is not set on the Worker. |

## Change the schema

Edit `src/lib/server/db/schema.ts`, then run `npm run db:generate` and `npm run db:migrate`.
