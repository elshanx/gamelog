# Design

gamelog looks like a 1990s game-magazine cross-review spread, applied to a normal web app. The style supplies type, colour, density and the score box. Navigation and controls stay standard.

Tokens live in `web/src/app/globals.css`. Button and field classes live in `web/src/components/class-names.ts`. Use them instead of new values.

## Colour

Light only.

| Token | Value | Use |
|---|---|---|
| `paper` | `#fbfbfc` | Page background. Neutral, never cream. |
| `ink` | `#141416` | Text, score box borders, section rules |
| `ink-muted` | `#54565c` | Status, dates, secondary text |
| `rule` | `#d5d6da` | Lines between entries |
| `tint` | `#e9effb` | Hover and selected backgrounds |
| `blue` | `#2b59c3` | Header, links, primary buttons, selection, focus |
| `blue-deep` | `#1d418f` | Hover on blue |
| `red` | `#d8261c` | Scores of 4.5 and 5, and errors. Nothing else. |

## Type

One family: Archivo, with its width axis.

- `condensed` (75% width, weight 800): page titles, game titles and scores.
- Normal width: everything people read or click.
- Tabular numerals for scores and counts.
- No small capitals above headings, and no monospace.

## Shape

- Square corners. No shadows, gradients or cards.
- 2px ink lines for score boxes, choice groups and section tops. 1px `rule` lines between entries.
- Controls are at least 44px high.

## Score box and score strip

The score box is the signature element: a ruled square with a large condensed number from 0.5 to 5, filled red at 4.5 and above.

- **Entry:** one box at the right. With no rating, show no box and leave no gap.
- **Game page:** up to four latest scores in joined boxes, then the average. Leave out the average when it would repeat a single score.
- **Log form:** the same strip as a radio group, so rating takes one tap.

## Patterns

- `LogEntry` is the only renderer for a log, on the feed, profile and game page.
- Status is always a drawn mark plus a word, never colour alone.
- Icons are authored SVG, never text characters.
- Missing covers show a ruled placeholder with the game's initial. Other missing facts are left out.
- On phones, the log form comes straight after the title and scores.
- A failed form keeps everything the user typed except the password.
- Loading states are quiet skeletons shaped like the content.

## Avoid

Cartoon or mascot styling, neon on black, plain grey tables, and marketing sections on the logged-out home page.
