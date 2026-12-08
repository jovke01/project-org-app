# devdeck

A self-hosted place to organize the projects you work on, personal and for work: status,
stack, ideas as todos, GitHub repo and live link.

Built with SvelteKit 3, Hono, Drizzle and Turso, and deployed to Cloudflare Workers.
It is designed for one user per installation.

## Try it locally

You need Node 22.17 or newer. No accounts are required.

```bash
git clone https://github.com/jovke01/project-org-app.git
cd project-org-app/app
npm install
cp .env.example .env
npm run db:migrate
npm run dev
```

## Self-host

You need a [Turso](https://turso.tech) account with its CLI, and a
[Cloudflare](https://cloudflare.com) account. Follow the deploy and Access steps in
[app/README.md](app/README.md). Check the current free-tier limits of both services.

Login is handled by Cloudflare Access. A deployment without it refuses all requests.

## Project layout

- `app/`: the application
- `00-product-spec.md`: what the app should do
- `01-backlog.md`: what comes next
- `_research/`: background notes

## License

[MIT](LICENSE)
