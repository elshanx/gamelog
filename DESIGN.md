# Design

gamelog is a dense, quiet game library. Covers carry the colour; the interface stays neutral. The reference is the library layout of Backloggd, without its branding. The mockup is `.impeccable/mocks/library/` (local only).

Tokens live in `web/src/app/globals.css` and `web/src/app/styles/base.css`. Shared classes live in `web/src/components/class-names.ts`. Use them instead of new values.

## Colour

Dark only, one palette. No page or game changes it.

| Token | Value | Use |
|---|---|---|
| `deep` | `#14161a` | Page background, text on accent |
| `panel` | `#1d2026` | Inputs, menus, secondary buttons |
| `rule` | `#2c3038` | Dividers and borders |
| `ink` | `#e8e9ec` | Text |
| `soft` | `#c5c8ce` | Review text |
| `mute` | `#9aa0aa` | Secondary text |
| `accent` | `#ff6b5e` | Primary button, hearts, focus ring, current tab |

Error text uses `danger` and always comes with words. Text keeps at least 4.5:1 contrast.

## Type

- The system UI font for everything. Body 14px.
- Section titles 15px bold. No display type and no huge headings.

## Shape and layout

- Flat 3:4 covers with 6px radius. No shadows, no 3D, no tilt. A game is always shown as its flat cover: no cases, boxes, shelves or piles.
- Buttons and inputs 6px radius. Menus 8px.
- Page width 75rem. Sections have a compact heading over a thin divider.
- Cover rows: eight across on desktop, six on tablets, sideways scroll on phones. Browse grids start at three across.

## Controls

- Controls are 44px high. With a mouse they may shrink to 36px or less.
- Fields use 16px text on touch screens, so phones do not zoom.
- The header holds the only search field. "Log a game" opens `/games` and focuses it.

## Signature elements

- **Hearts:** ratings are five small hearts with halves, stored as 1 to 10. Never stars.
- **GG:** the word for a like. Never a heart.
- **Quick log:** the "+" on a cover opens status and whole hearts. It is anchored to the cover on wide screens and a bottom sheet on phones. It never changes the review.

## Patterns

- Each home section loads and fails on its own, with a retry.
- Empty states say what to do next.
- Release dates show only what is known: `23 Feb 2027`, `Feb 2027`, `Q2 2027`, `2027` or `TBA`.
- Players without an avatar show initials.
- Leave missing facts out. Never invent them.

## Pages

- **Game:** a faded artwork banner, the cover with the log panel under it, then the facts, summary, ratings, friends and reviews. Phones put a small cover beside the title, then the log panel.
- **Profile:** avatar, name, bio, counts and four favourite covers, then Played, Playing, Backlog and Diary tabs. Sort, rating filter and page live in the URL.
- **Removing a log:** "Remove log" sits in the quick log menu and the game page panel. A log with a review asks first, inline.
- **Login and sign-up:** one narrow column with a heading over a divider. A visit from a game page shows its cover and name.
- **Settings:** Photo, Profile, Preview, Favourites, Password and Delete account sections. The preview sits beside the forms on wide screens and after the profile form on phones.
- **Forgot and new password:** the login column. The answer never says whether an account exists.
- **Favourites picker:** searches the player's whole library and shows 48 games at a time.
- **404 and errors:** left-aligned heading over a divider, one line of advice, then the actions. The global error screen keeps the wordmark.
- **Report and block:** quiet "Report" text buttons on reviews and profiles, "Block" beside Follow. Both ask in a modal. A blocked player's page shows only their name, with Unblock and Report. Settings lists blocked players.
- **Hidden review:** others see "Moderators hid this review." The author still sees the text.
- **Admin reports:** `/admin/reports`, one row per report with checkboxes for what to do and one button to close it.
- **Privacy and terms:** one column of short titled sections. Unset owner values show as highlighted placeholders.
- **Share image and icons:** the coral heart on the page background. The share image adds the wordmark and one line.
