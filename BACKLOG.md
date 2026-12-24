# Backlog

- Missing game pages return HTTP 200 with a "not found" screen instead of 404 (streamed page, `notFound()` inside Suspense). Fix so the status is 404.
- Custom lists.
- Game page redesign: keep the typed review when the session has ended or the log changed in another tab. Both lose it today.
- Search redesign: when search is unavailable, keep the search box and show the message inline. Today the whole page is replaced by an error.
- Home lists show 20 games with no sign of more. Load more or link to the shelf.
- Name the pages: home, profile and search are all titled "gamelog". Name the unfollow button for what it does.
- Rare hydration warning (attribute mismatch) seen twice around login, both just after a dev server restart. Not reproduced since. Capture the full message if it returns.
