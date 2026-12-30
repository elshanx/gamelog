# gamelog

A web app like Letterboxd, for games. Log what you played, are playing or want to play, rate it, write a review and see what your friends are playing.

- `api/`: Go, PostgreSQL, game data from [IGDB](https://www.igdb.com)
- `web/`: Next.js, TypeScript, Tailwind, shadcn/ui
- `deploy/`: Docker Compose setup for one server

## Run it locally

You need Go 1.27, Node 24, pnpm and Docker. You also need a Client ID and Client Secret from the [Twitch developer console](https://dev.twitch.tv/console), which gives access to IGDB.

Start the database:

```bash
docker compose up -d
```

Create the settings files, then put your Twitch ID and secret into `api/.env`:

```bash
cp api/.env.example api/.env
cp web/.env.example web/.env.local
```

Start the API. It creates the database tables when it starts.

```bash
make -C api run
```

In a second terminal, start the web app:

```bash
pnpm -C web install
pnpm -C web dev
```

Open http://localhost:4310.

## Tests

The API tests use the database in `TEST_DATABASE_URL`.

```bash
set -a && . api/.env && set +a && make -C api test
```

```bash
pnpm -C web test
```

## Deploy

See [deploy/README.md](deploy/README.md).
