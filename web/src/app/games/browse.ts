import type { GameListName } from "@/lib/games";

export const BROWSE = {
  popular: { label: "Trending", title: "Trending games", description: "The games people are playing and talking about now.", href: "/games", list: "popular", showDate: false },
  new: { label: "New", title: "New releases", description: "Games released recently, with covers and release dates.", href: "/games?list=new", list: "new", showDate: true },
  announced: { label: "Announced", title: "Announced games", description: "Upcoming games and when they are due.", href: "/games?list=announced", list: "upcoming", showDate: true },
} satisfies Record<string, { label: string; title: string; description: string; href: string; list: GameListName; showDate: boolean }>;

export type BrowseTab = keyof typeof BROWSE;

export function parseBrowse(value: string | undefined): BrowseTab {
  return value === "new" || value === "announced" ? value : "popular";
}
