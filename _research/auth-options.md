# Auth options

Assumes a single user. If other people need their own projects, the schema needs an
owner column and option 3 becomes the right one.

| Option | Code | Cost | Trade-off |
| --- | --- | --- | --- |
| 1. Cloudflare Access (chosen) | Almost none | Free for small teams | Configured in the dashboard. Must cover preview URLs too. |
| 2. Shared password (removed) | Small | Free | HTTP Basic: no logout, no rate limiting. Use a long random password. |
| 3. GitHub OAuth | Medium | Free | Real accounts, and the token can later read repo data. |

Decision: option 1. The app also verifies the Access token (`app/src/lib/server/access.ts`).
