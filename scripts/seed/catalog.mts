import { send } from "./client.mts";
import type { Config } from "./config.mts";
import { otherSlugs, popularSlugs } from "./games.mts";
import { sql } from "./sql.mts";
import type { Game } from "./plan-logs.mts";

export async function loadCatalog(config: Config): Promise<Game[]> {
  const games: Game[] = [];
  const today = new Date().toISOString().slice(0, 10);
  for (const slug of [...popularSlugs, ...otherSlugs]) {
    try {
      const { data } = await send<{ releaseDate: string | null }>(config.api, "GET", `/v1/games/${slug}`);
      const released = data.releaseDate !== null && data.releaseDate <= today;
      games.push({ slug, released, weight: popularSlugs.includes(slug) ? 6 : 1 });
    } catch (error) {
      console.warn(`skipped ${slug}: ${(error as Error).message}`);
    }
  }
  return games;
}

export function cachedSlugs(config: Config): string[] {
  return sql(config, "select slug from games where cover_url <> '' and slug ~ '^[a-z0-9_-]+$' order by id limit 480;");
}
