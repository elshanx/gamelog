import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { loadGameList } from "@/lib/games";
import { gameHref } from "@/lib/params";
import { SITE_URL } from "@/lib/site";

const PAGES = ["/", "/games", "/games?list=new", "/games?list=announced", "/signup", "/login", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const lists = await Promise.all((["popular", "new", "upcoming"] as const).map(loadGameList));
  const games = new Set(lists.flatMap((list) => list ?? []).map(({ slug }) => gameHref(slug)));
  return [...PAGES, ...games].map((path) => ({ url: new URL(path, SITE_URL).href }));
}
