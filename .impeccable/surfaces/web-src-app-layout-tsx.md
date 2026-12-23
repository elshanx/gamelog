---
version: 1
slug: "web-src-app-layout-tsx"
primary_target: "web/src/app/layout.tsx"
related_targets: []
---

Mode: Operate. Scope: the whole web app (feed, game search, game page, profile, settings, login, signup).

Audience and job: a dedicated player logs a game in one or two taps, then checks what friends thought. Logging must feel quick and clean. Must not feel cartoonish or like a sterile spreadsheet. Logged-out home is a simple sign-in entry, not a landing page.

The user left the direction round without picking; the assigned direction was built on "start building". It may be replaced on request.

## Direction contract

THESIS: every log is a scored entry in a game-magazine cross review. The score box leads, not the poster grid this category always ships.

OWN-WORLD: neutral paper white, near-black ink rules, a solid blue shell, red reserved for top scores and errors. One grotesque family used at two widths: condensed heavy for scores and titles, normal for reading. Square corners, no shadows. Status is a drawn mark plus a word, never colour alone.

STORY: the visitor sees who played what and the score at a glance, opens a game, compares the latest scores, and adds their own.

FIRST VIEWPORT: blue top bar with name, search and account links. Feed below in one ruled column: cover left, game title and player centre, score box right, review underneath. On a game page: cover and facts left, title and score strip centre, the log form beside it, visible without scrolling on desktop.

FORM: Cross-Review Page, position 4 of 7. seed: 39874be3e304310e. Signature move: the score strip, up to four players' latest scores in joined ruled boxes with the average as the closing box. The rating input reuses the same strip.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
