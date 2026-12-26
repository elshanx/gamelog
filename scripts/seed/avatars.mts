import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { root } from "./config.mts";
import { pick, seeded, type Random } from "./random.mts";
import type { Person } from "./data/types.mts";

const folder = new URL("web/public/seed-avatars/", root);
const WITHOUT = new Set(["empty_account", "symbols_only", "emoji_party", "supercalifragilistic"]);

function tiles(random: Random, hue: number): string {
  const cells = Array.from({ length: 15 }, (_, i) => ({ x: i % 3, y: Math.floor(i / 3), on: random() > 0.45 }));
  const rects = cells
    .filter((cell) => cell.on)
    .flatMap(({ x, y }) => [...new Set([x, 4 - x])].map((column) => `<rect x="${10 + column * 16}" y="${10 + y * 16}" width="16" height="16"/>`));
  return `<rect width="100" height="100" fill="hsl(${hue} 30% 22%)"/><g fill="hsl(${hue} 70% 68%)">${rects.join("")}</g>`;
}

function face(random: Random, hue: number): string {
  const mouth = pick(random, ["M38 66q12 10 24 0", "M38 68h24", "M40 70q10-10 20 0", "M36 62q14 18 28 0z"]);
  const top = pick(random, ["M22 44q2-32 28-30t28 30q-28-14-56 0z", "M26 30l8-18 12 14 12-18 16 22z", "M20 40a30 30 0 0 1 60 0h-60z"]);
  return `<rect width="100" height="100" fill="hsl(${hue} 55% 70%)"/><circle cx="50" cy="56" r="30" fill="hsl(${(hue + 40) % 360} 45% ${35 + Math.floor(random() * 45)}%)"/><path d="${top}" fill="hsl(${(hue + 190) % 360} 40% 28%)"/><circle cx="40" cy="52" r="4" fill="#14161a"/><circle cx="60" cy="52" r="4" fill="#14161a"/><path d="${mouth}" fill="none" stroke="#14161a" stroke-width="3" stroke-linecap="round"/>`;
}

function orbits(random: Random, hue: number): string {
  const circles = Array.from({ length: 4 }, (_, i) => `<circle cx="${Math.floor(random() * 100)}" cy="${Math.floor(random() * 100)}" r="${16 + Math.floor(random() * 30)}" fill="hsl(${(hue + i * 47) % 360} 65% ${45 + i * 8}%)" opacity="0.85"/>`);
  return `<rect width="100" height="100" fill="hsl(${hue} 40% 30%)"/>${circles.join("")}`;
}

export function writeAvatars(people: Person[]): [string, string][] {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  const random = seeded(7);
  return people.flatMap(([username]): [string, string][] => {
    if (username === "ghost_404") return [[username, "/seed-avatars/missing.svg"]];
    if (WITHOUT.has(username) || random() < 0.18) return [];
    const art = pick(random, [tiles, face, face, orbits])(random, Math.floor(random() * 360));
    writeFileSync(new URL(`${username}.svg`, folder), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${art}</svg>\n`);
    return [[username, `/seed-avatars/${username}.svg`]];
  });
}
