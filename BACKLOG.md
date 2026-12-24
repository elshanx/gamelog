# Backlog

- Missing game pages return HTTP 200 with a "not found" screen instead of 404 (streamed page, `notFound()` inside Suspense). Fix so the status is 404.
- Custom lists.
- Dismiss Dependabot `deepmerge` alert (test-only, no fix available).
- Verify IGDB `game_type` ids (0, 8, 9) against live data; currently inferred from the old `category` enum.
- Feed: per-followee top-N query if feeds get heavy.
- Run lint, tests and builds in CI. The API contract check only runs with `make lint`, `pnpm lint` and `pnpm build` today.
