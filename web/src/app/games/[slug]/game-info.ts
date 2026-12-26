import type { Metadata } from "next";
import { formatRelease, truncate } from "@/lib/format";
import type { Game } from "@/lib/games";
import { openGraph } from "@/lib/site";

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

export function platformList(platforms: string[]): string[] {
  const rank = (name: string) => {
    const position = PLATFORMS.findIndex(([full]) => full === name);
    return position === -1 ? PLATFORMS.length : position;
  };
  return [...platforms].sort((a, b) => rank(a) - rank(b)).map((name) => PLATFORMS[rank(name)]?.[1] ?? name);
}

export function gameFacts({ developer, releaseDate, releasePrecision, genres, platforms }: Game): string[] {
  return [
    formatRelease(releaseDate, releasePrecision),
    developer,
    genres.join(", "),
    platformList(platforms).join(", "),
  ].filter(Boolean);
}

export function averageHearts(averageRating: number): string {
  return (averageRating / 2).toFixed(1);
}

export function description(summary: string): string {
  return truncate(summary, DESCRIPTION_LENGTH);
}

export function gameMetadata({ name, summary, artworkUrl, coverUrl }: Game): Metadata {
  const image = artworkUrl || coverUrl;
  const text = description(summary) || `Ratings and reviews of ${name} on gamelog.`;
  return {
    title: name,
    description: text,
    openGraph: openGraph(name, text, image),
    twitter: { card: artworkUrl || !coverUrl ? "summary_large_image" : "summary" },
  };
}
