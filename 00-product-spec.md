# Product spec

One place to organize the projects you work on, personal and work.

## Each project has

- Name and notes
- Status: `active`, `planned` (to be started), `paused`, `done`
- Category: `personal` or `work`
- Stack (tags)
- Ideas, kept as todos
- GitHub repo link
- Live link

## Stack

- SvelteKit 3 with `@sveltejs/adapter-cloudflare`
- Hono mounted at `/api/*` through a SvelteKit catch-all route
- Drizzle ORM with `@libsql/client/web` (local development uses a SQLite file)
- Turso free tier and Cloudflare Workers free tier

## Style

Modern, programmer themed: dark, monospace, terminal wording.

## Constraints

- Stay inside the free tiers.
- Keep auth minimal: Cloudflare Access, single user.
