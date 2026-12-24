# Backlog

- Missing game pages return HTTP 200 with a "not found" screen instead of 404 (streamed page, `notFound()` inside Suspense). Fix so the status is 404.
- Custom lists.
- Dismiss Dependabot `deepmerge` alert (test-only, no fix available).
- Feed: per-followee top-N query if feeds get heavy.
- Run lint, tests and builds in CI. The API contract check only runs with `make lint`, `pnpm lint` and `pnpm build` today.
- Before public launch: limit failed logins and sign-ups. None today (500 guesses ran at 171 per second).
- Delete expired sessions. Each login adds a row and nothing removes old ones.
- Decide whether players can GG their own logs. They can today.
- Saving a log again without changes moves it to the top of the feed.
- Game page redesign: keep the typed review when the session has ended or the log changed in another tab. Both lose it today.
- Search redesign: when search is unavailable, keep the search box and show the message inline. Today the whole page is replaced by an error.
- Home lists show 20 games with no sign of more. Load more or link to the shelf.
- Name the pages: home, profile and search are all titled "gamelog". Name the unfollow button for what it does.
- Rare hydration warning (attribute mismatch) seen twice around login, both just after a dev server restart. Not reproduced since. Capture the full message if it returns.
- One player who logs many games in a row fills the whole Friends list on home. Group or limit logs per player.
