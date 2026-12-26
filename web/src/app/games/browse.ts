import type { GameListName } from "@/lib/games";

export const BROWSE = {
  popular: { label: "Trending", title: "Trending games", href: "/games", list: "popular", showDate: false },
  new: { label: "New", title: "New releases", href: "/games?list=new", list: "new", showDate: true },
  announced: { label: "Announced", title: "Announced games", href: "/games?list=announced", list: "upcoming", showDate: true },
} satisfies Record<string, { label: string; title: string; href: string; list: GameListName; showDate: boolean }>;

export type BrowseTab = keyof typeof BROWSE;

export function parseBrowse(value: string | undefined): BrowseTab {
  return value === "new" || value === "announced" ? value : "popular";
}
