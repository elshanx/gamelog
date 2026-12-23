# Backlog

- **Next after the design:** add an OpenAPI spec for the Go API and generate the web app's TypeScript types from it, replacing the hand-written ones in `web/src/lib/`. A contract mismatch should fail the build.
- Missing game pages return HTTP 200 with a "not found" screen instead of 404 (streamed page, `notFound()` inside Suspense). Fix so the status is 404.
- Custom lists.
- Dismiss Dependabot `deepmerge` alert (test-only, no fix available).
- Verify IGDB `game_type` ids (0, 8, 9) against live data; currently inferred from the old `category` enum.
- Feed: per-followee top-N query if feeds get heavy.
