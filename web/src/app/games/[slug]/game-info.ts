import type { Metadata } from "next";
import type { Game } from "@/lib/games";
import type { Log } from "@/lib/social";

const PLATFORMS: [name: string, short: string][] = [
  ["PC (Microsoft Windows)", "PC"],
  ["PlayStation 5", "PS5"],
  ["Xbox Series X|S", "Series X|S"],
  ["Nintendo Switch 2", "Switch 2"],
  ["Nintendo Switch", "Switch"],
  ["PlayStation 4", "PS4"],
  ["Xbox One", "Xbox One"],
  ["PlayStation 3", "PS3"],
  ["PlayStation 2", "PS2"],
  ["Nintendo GameCube", "GameCube"],
  ["Super Nintendo Entertainment System", "SNES"],
  ["Nintendo Entertainment System", "NES"],
];

const DESCRIPTION_LENGTH = 160;

export function releaseYear(date: string | null): string {
  return date?.slice(0, 4) ?? "";
}

export function platformList(platforms: string[]): string[] {
  const rank = (name: string) => {
    const position = PLATFORMS.findIndex(([full]) => full === name);
    return position === -1 ? PLATFORMS.length : position;
  };
  return [...platforms].sort((a, b) => rank(a) - rank(b)).map((name) => PLATFORMS[rank(name)]?.[1] ?? name);
}

export function gameFacts({ developer, releaseDate, genres, platforms }: Game): string[] {
  return [
    [developer, releaseYear(releaseDate)].filter(Boolean).join(", "),
    genres.join(", "),
    platformList(platforms).join(", "),
  ].filter(Boolean);
}

export function averageHearts(averageRating: number): string {
  return (averageRating / 2).toFixed(1);
}

export function boxQuotes(logs: Log[], viewerId: number | undefined): Log[] {
  return logs.filter(({ review, user }) => review && user.id !== viewerId).slice(0, 3);
}

export function barcodeBars(slug: string): { x: number; width: number }[] {
  let x = 0;
  return [...slug.padEnd(14, "gamelog").slice(0, 22)].map((char) => {
    const bar = { x, width: 1 + (char.charCodeAt(0) % 3) };
    x += bar.width + 2;
    return bar;
  });
}

export function description(summary: string): string {
  if (summary.length <= DESCRIPTION_LENGTH) return summary;
  const cut = summary.slice(0, DESCRIPTION_LENGTH);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

export function gameMetadata({ name, summary, artworkUrl, coverUrl }: Game): Metadata {
  const image = artworkUrl || coverUrl;
  const text = description(summary) || undefined;
  return {
    title: name,
    description: text,
    openGraph: { title: name, description: text, images: image ? [image] : [] },
    twitter: { card: artworkUrl ? "summary_large_image" : "summary" },
  };
}
