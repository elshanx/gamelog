# Running gamelog in production

First-time setup is in [LAUNCH.md](../LAUNCH.md). Run the commands below from `deploy/` on the server.

## What runs

One server with Docker Compose (`compose.yml`):

| Service | Job |
| --- | --- |
| `caddy` | The only public ports (80, 443). HTTPS certificates, per-IP rate limits, `/healthz`. |
| `web` | Next.js standalone server. |
| `api` | Go API, reachable only inside the Compose network. Applies migrations when it starts. |
| `postgres` | PostgreSQL 17 in the `postgres_data` volume. |
| `backup` | `pg_dump` once a day into `backups/`, keeps 14 days. |

Run one copy of `api` and `web`. Do not scale them.

## Free hosting: Render and Supabase

`render.yaml` runs the whole site as one free Render service (the `all-in-one` stage of the root `Dockerfile`: Caddy, web and API in one container, API not public). The database is a free Supabase project.

1. In Supabase, turn off the Data API (Project Settings → Data API). The app connects to Postgres directly, and the API would otherwise expose tables.
2. In Supabase, open Connect and copy the **Session pooler** connection string. Put the database password in it and add `?sslmode=require`.
3. In Render, choose New → Blueprint, pick this repository and fill in the values it asks for. If Render gives the service another address, change `SITE_URL` and `ALLOWED_ORIGIN` to it.

Render deploys each push to `main` after CI passes. Compared with the server setup: the service sleeps after 15 minutes without traffic, there are no backups, and password reset is off because free services cannot send mail on the usual ports. Render sits behind Cloudflare, so the rate limits read the visitor's address from `CF-Connecting-IP` (`CLIENT_IP_HEADER`). After changing hosting, check that an 11th quick POST to `/login` gets 429.

## Environment

`deploy/.env` holds these (see `.env.example`). Put single quotes around a value that contains `$`.

| Name | Required | Meaning |
| --- | --- | --- |
| `DOMAIN` | yes | Bare host name, such as `example.com`. No `https://`, no slash. |
| `POSTGRES_PASSWORD` | yes | Letters and digits only, because it goes inside a URL. Set once: changing it here does not change it in an existing database. |
| `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET` | yes | IGDB access. |
| `LEGAL_NAME`, `CONTACT_EMAIL`, `LEGAL_JURISDICTION` | yes | Shown on `/privacy` and `/terms`. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM` | no | Password reset email. Without `SMTP_HOST` the reset is off. Port 587 (STARTTLS) or 465. |

`compose.yml` sets the rest: `DATABASE_URL`, `ALLOWED_ORIGIN` and `SITE_URL` (both `https://DOMAIN`), `API_URL` and `COOKIE_SECURE=true`. Never set `APP_ENV` in production.

`DOMAIN` and the three legal values are built into pages. CI takes them from the repository variables of the same names, so change them in both places, then re-run the `ci` workflow on `main` and deploy. `sh deploy.sh` without `pull` builds on the machine instead, which needs about 4 GB of memory.

## Release

```sh
git pull && sh deploy.sh pull
```

This downloads the images that CI built for this commit (wait for CI to pass first), takes a backup, then replaces the containers. The new API applies migrations before it serves. The site is unavailable for a few seconds.

To go back after a bad release:

```sh
git checkout <previous commit>
sed -i '/^TAG=/d' .env && echo "TAG=$(git rev-parse HEAD)" >> .env
docker compose pull caddy web api
sh restore.sh backups/<the backup deploy.sh just printed>
```

Anything saved after that backup is lost. The checkout leaves you off the branch: once a fix is pushed, run `git switch main` (or `redesign`) and release as usual.

## Backups

```sh
ls -l backups
docker compose run --rm --no-deps backup once
docker compose logs backup
sh restore.sh backups/gamelog-YYYYMMDD-HHMMSS.dump
```

The dump holds everything users create, photos included. `restore.sh` loads it into a second database first and only replaces the live one if that succeeds. A restore brings back accounts and sessions that were deleted after the dump was taken, so delete those again.

On a new server: follow LAUNCH.md up to the first deploy, copy the dump into `deploy/backups/`, then run `restore.sh`.

Backups on the same server do not survive losing the server. Set up the off-site copy in LAUNCH.md.

## Logs

```sh
docker compose logs -f api web caddy
docker compose ps
```

Docker rotates them (5 files of 10 MB per service). The API logs one JSON line per request without IP addresses. Caddy has no access log, and IP addresses are removed from its error and rate limit messages, which is what the privacy page promises. If you turn an access log on, change that page.

## Uptime

`https://DOMAIN/healthz` answers 200 only when the API can reach the database. Monitor it and `https://DOMAIN/`.

## Rate limits

Per IP address (IPv6 per /64), in `Caddyfile`:

| Requests | Limit per minute |
| --- | --- |
| POSTs to `/login`, `/signup`, `/forgot-password`, `/reset-password` | 10 |
| All POSTs (every save, like, follow and sign-in) | 60 |
| Game searches (`/games?q=`) | 30 |
| Search suggestions (`/search-suggestions`) | 90 |
| Everything except `/_next/static` | 600 |

A form action can be sent to any page address, so the 60 limit is the one that holds against a script. Many mobile users can share one address: raise the numbers if real users hit them, then release as usual.

The limits assume visitors reach Caddy directly. Publish only an `A` record: on the default Docker network, IPv6 visitors would all appear as one address. If you put a CDN or load balancer in front, configure Caddy's `trusted_proxies` and change the key, or every visitor shares one limit.

IGDB allows the whole site 4 requests a second. The search limit keeps one address from using it up. Addresses of games that are not stored yet (`/games/<name>`) also reach IGDB and only the 600 limit covers them.

The API's own limits (logins per account, sign-ups and reset emails per second) still apply.

## First admin

Sign up on the site, then run this with your username in lowercase:

```sh
docker compose exec postgres psql -U gamelog -d gamelog -c "update users set is_admin = true where username = 'YOUR_USERNAME'"
```

It prints `UPDATE 1`. Reports are at `/admin/reports`.
