# Design

gamelog is a dense, quiet game library. Covers carry the colour; the interface stays neutral. The reference is the library layout of Backloggd, without its branding.

Tokens live in `web/src/app/globals.css` and `web/src/app/styles/base.css`. Components are shadcn/ui on Base UI in `web/src/components/ui`, trimmed to what the app uses. Use them and their variants instead of new values.

## Colour

Dark only, one palette. No page or game changes it.

| Token | shadcn name | Value | Use |
|---|---|---|---|
| `deep` | `background`, `primary-foreground` | `#14161a` | Page background, text on coral |
| `panel` | `card`, `popover`, `secondary`, `muted` | `#1d2026` | Inputs, menus, secondary buttons |
| `rule` | `border` | `#2c3038` | Dividers and borders |
| `ink` | `foreground` | `#e8e9ec` | Text |
| `soft` | | `#c5c8ce` | Review text |
| `mute` | `muted-foreground` | `#9aa0aa` | Secondary text |
| `primary` | `primary`, `ring` | `#ff6b5e` | Coral: primary button, hearts, focus ring, current tab |
| `tint` | `accent` | `ink` at 9% | Hover and highlight surface |
| | `input` | `ink` at 40% | Field and checkbox outline |
| `danger` | `destructive` | `#ff9b92` | Errors, destructive actions |
| `success` | | `#86d6ae` | Saved, sent, changed |
| `warning` | | `#f2c46d` | Unsaved draft, hidden review, unset owner value |
| `shade` | | `#06080c` | Shadows and backdrops |

In shadcn code `accent` is the hover surface, not the coral. The default Tailwind palette is off, and there is no light theme.

- Greys, borders and shadows share the blue-grey hue of `deep`. No neutral grey and no pure black.
- Never use default green or red.
- A state never relies on colour alone: `ToneIcon` and words go with `danger`, `success` and `warning`. A given GG shows a tick.
- Text keeps at least 4.5:1 contrast, the focus ring at least 3:1.

## Type

- The system UI font for everything. Body 14px.
- Nothing lighter than regular weight. Below 12px only bold avatar initials.
- Usernames, codes and the 404 mark use slashed zeros.
- A quote mark at the start of a line hangs outside the text edge.
- Section titles 15px bold. No display type and no huge headings.

## Shape and layout

- Flat 3:4 covers with 6px radius. No shadows, no 3D, no tilt. A game is always shown as its flat cover: no cases, boxes, shelves or piles.
- Buttons and inputs 6px radius. Menus 8px.
- Page width 75rem. Sections have a compact heading over a thin divider.
- Activity, reports, privacy and terms keep a narrow column that starts on the header edge. Login stays centred.
- Full-height screens use `svh`, never `vh` or `dvh`.
- No sideways page scroll. Long words and links wrap.
- Cover rows: eight across on desktop, six on tablets, sideways scroll on phones. Browse grids start at three across.

## Controls

- Controls are 44px high. With a mouse they may shrink to 36px or less.
- Fields use 16px text on touch screens, so phones do not zoom.
- Button labels stay on one line.
- Every control shows the coral `:focus-visible` ring. Do not add `outline-none` or ring styles to a component. Inside a scroller or a filled segment the ring is inset, and on a filled segment it is `deep`. A cover row scrolls a focused cover fully into view.
- A hover or focus highlight extends past the text, so the text stays on the shared left edge.
- The header holds the only search field. "Log a game" opens `/games` and focuses it.
- A link that looks like a button takes `buttonVariants()` and stays a link.
- Tabs are navigation links with `aria-current`, not shadcn `Tabs`: each one changes the URL.
- Selects are native (`NativeSelect`), so phones keep their own picker.
- The account menu is a dropdown, and a bottom sheet on phones. Quick log is a popover, and a sheet on phones.
- Every overlay holds its open state in `useOverlay`, so it closes when Next hides the route.
- A server action form with radios or checkboxes sets `onReset={keepFields}`. React resets forms after an action, which would clear the hidden inputs.

## Signature elements

- **Hearts:** ratings are five small hearts with halves, stored as 1 to 10. Never stars.
- **GG:** the word for a like. Never a heart.
- **Quick log:** the "+" on a cover opens status and whole hearts. It is anchored to the cover on wide screens and a bottom sheet on phones. It never changes the review.

## Motion

- Only `transform` and `opacity` move, always with `ease-snap`. Reduced motion turns it off.
- Overlays animate in and out with `motion-pop` (popovers, dialogs, menus), `motion-sheet` (bottom sheets) and `motion-fade` (backdrops).
- A pressed button shrinks slightly. A new page fades and rises in through `app/template.tsx`.
- A fade uses the multi-stop `fade-down` mask, never a two-stop gradient.

## Patterns

- Each home section loads and fails on its own, with a retry.
- Empty states say what to do next.
- Release dates show only what is known: `23 Feb 2027`, `Feb 2027`, `Q2 2027`, `2027` or `TBA`.
- Players without an avatar show initials.
- Leave missing facts out. Never invent them.

## Pages

- **Game:** a faded artwork banner, the cover with the log panel under it, then the facts, summary, ratings, friends and reviews. Phones put a small cover beside the title, then the log panel. A "Similar games" cover row sits above the reviews and scrolls sideways, with arrow buttons for a mouse; it streams in and is left out when there is nothing to show.
- **Profile:** avatar, name, bio, counts and four favourite covers, then Played, Playing, Want to play and Diary tabs. Sort, rating filter and page live in the URL.
- **Activity:** logs grouped by day. Every cover is the same size. A log with a rating or review gets larger hearts and review text. "Popular with friends" lists games that two or more followed players logged in 30 days, as a right column on desktop and a sideways row above the feed on phones.
- **Games:** Trending, New, Announced and All games tabs. All games has 48 games a page, most rated first.
- **Removing a log:** "Remove log" sits in the quick log menu and the game page panel. A log with a review asks first, inline.
- **Login and sign-up:** one narrow column with a heading over a divider. A visit from a game page shows its cover and name.
- **Settings:** Photo, Profile, Favourites, Blocked players, Password and Delete account rows. From 768px each row names the setting on the left and holds its controls on the right. A chosen photo previews in the avatar until it is saved or cancelled. Delete account stays folded until asked for.
- **Forgot and new password:** the login column. The answer never says whether an account exists.
- **Favourites picker:** searches the player's whole library and shows 48 games at a time.
- **404 and errors:** left-aligned heading over a divider, one line of advice, then the actions. The global error screen keeps the wordmark.
- **Report and block:** quiet "Report" text buttons on reviews and profiles, "Block" beside Follow. Both ask in a modal. A blocked player's page shows only their name, with Unblock and Report. Settings lists blocked players.
- **Hidden review:** others see "Moderators hid this review." The author still sees the text.
- **Admin reports:** `/admin/reports`, one row per report with checkboxes for what to do and one button to close it.
- **Privacy and terms:** one column of short titled sections. Unset owner values show as highlighted placeholders.
- **Share image and icons:** the coral heart on the page background. The share image adds the wordmark and one line.
