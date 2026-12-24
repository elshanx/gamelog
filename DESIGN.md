# Design

The game you are on takes over the room. Its artwork fills the page and its colours tint the whole interface. gamelog feels like a console home screen for your friends' game diary. The owner approved this look on 2026-12-24 from the mockup in `.impeccable/mocks/console/` (local only).

Tokens live in `web/src/app/globals.css`. Shared classes live in `web/src/components/class-names.ts`. Use them instead of new values.

## Colour

Dark only. There is no fixed brand accent: six colours come from the API as each game's `theme`.

| Token | Use |
|---|---|
| `deep` | Page background and scrim |
| `panel` | Raised surfaces |
| `accent` | Primary button, hearts, focus ring, selection |
| `soft` | Large light accents |
| `ink` | Text |
| `mute` | Secondary text |

- Pages without a game, and games without a theme, use the default theme.
- Colours change over 450ms.
- The scrim keeps text at 4.5:1 or better on any artwork, including pure white. Never rely on the art being dark.
- Error text uses its own token and always comes with words.

## Type

- **Anybody**, wide and heavy: game titles, names, section titles and scores.
- **Onest**: everything people read or click.
- No monospace. No small capitals above headings.

## Shape and depth

- Covers 14px, panels 20px, buttons and tabs fully rounded, inputs 12px.
- Depth comes from light and overlap. Artwork or a case breaks out of its frame once per screen.
- Controls are at least 44px high.

## Signature elements

- **Hearts:** ratings are five hearts with halves, stored as 1 to 10. Never stars.
- **GG:** the word for a like. Never a heart.
- **Case:** a game is a physical box with a spine. It stands on the shelf, pulls out on hover or focus, and lies flat in the backlog pile.
- **Dock:** the row of covers on home. The focused cover grows and drives the artwork and colours.

## Patterns

- Artwork falls back to a screenshot, then to a blurred cover, then to the default theme. Every state must look intended.
- Players without an avatar show initials.
- On phones, the log form comes before the case.
- Label numbers by what they count. An average over all players is never called "friends".
- Leave missing facts out. Never invent them.
- Icons are authored SVG, never text characters.
- A failed form keeps everything the user typed except the password.
- Loading states are quiet skeletons shaped like the content.

## Motion

- Animate transform, opacity and the registered colour tokens only. The heart fill is the one exception.
- Motion is fast, interruptible and eases out. It never blocks input.
- Honour reduced motion.

## Avoid

Fixed neon accents, purple to blue gradients, glass effects everywhere, stat tiles, Letterboxd's green, orange and blue, and light pages with ruled boxes.
