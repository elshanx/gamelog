import { send } from "./client.mts";
import { passwordFor, SEED_DOMAIN, type Config } from "./config.mts";
import { sql } from "./sql.mts";
import type { Person } from "./data/types.mts";
import type { PlannedLog } from "./plan-logs.mts";

export type Sessions = Map<string, string>;

export async function createAccounts(config: Config, people: Person[]): Promise<Sessions> {
  const sessions: Sessions = new Map();
  for (const [username, displayName, , , bio] of people) {
    const signup = { username, email: `${username}@${SEED_DOMAIN}`, password: passwordFor(username) };
    const { session } = await send(config.api, "POST", "/v1/auth/signup", signup);
    if (!sessions.size && !sql(config, `select 1 from users where email = '${signup.email}';`).length) {
      throw new Error("The API writes to a different database than DATABASE_URL. Stopping.");
    }
    await send(config.api, "PATCH", "/v1/me", { displayName, bio }, session);
    sessions.set(username, session);
  }
  return sessions;
}

export async function createLogs(api: string, sessions: Sessions, logs: PlannedLog[]): Promise<Map<PlannedLog, number>> {
  const ids = new Map<PlannedLog, number>();
  for (const log of logs) {
    const { username, slug, status, rating, review } = log;
    const { data } = await send<{ id: number }>(api, "PUT", `/v1/games/${slug}/log`, { status, rating, review }, sessions.get(username));
    ids.set(log, data.id);
  }
  return ids;
}

export async function createFollows(api: string, sessions: Sessions, follows: [string, string][]) {
  for (const [follower, followee] of follows) {
    await send(api, "PUT", `/v1/users/${followee}/follow`, undefined, sessions.get(follower));
  }
}

export async function createLikes(api: string, sessions: Sessions, likes: [string, number][]) {
  for (const [username, id] of likes) {
    await send(api, "PUT", `/v1/logs/${id}/like`, undefined, sessions.get(username));
  }
}

export async function createFavourites(api: string, sessions: Sessions, favourites: [string, string[]][]) {
  for (const [username, slugs] of favourites) {
    await send(api, "PUT", "/v1/me/favourites", { slugs }, sessions.get(username));
  }
}
