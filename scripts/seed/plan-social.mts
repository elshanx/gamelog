import { sample, type Random } from "./random.mts";
import type { Person } from "./data/types.mts";
import type { PlannedLog } from "./plan-logs.mts";

const WELL_KNOWN = new Set(["gunel_ex", "leyla_pixels", "murad_hq", "sam_scummer", "rtl_player", "zoe_vale", "backlog_beast"]);

export function planFollows(people: Person[], random: Random): [string, string][] {
  const names = people.map(([username]) => username);
  return people
    .filter(([username]) => username !== "empty_account")
    .flatMap(([username]) => {
      const others = names.filter((name) => name !== username);
      const followed = sample(random, others, 2 + Math.floor(random() * 22), (name) => (WELL_KNOWN.has(name) ? 8 : 1));
      return followed.map((name): [string, string] => [username, name]);
    });
}

export function planLikes(people: Person[], logs: PlannedLog[], random: Random): [string, PlannedLog][] {
  const names = people.map(([username]) => username).filter((name) => name !== "empty_account");
  return logs
    .filter((log) => log.review)
    .flatMap((log, index) => {
      const count = index % 40 === 0 ? 60 + Math.floor(random() * 30) : Math.floor(random() ** 3 * 16);
      const others = names.filter((name) => name !== log.username);
      return sample(random, others, count).map((name): [string, PlannedLog] => [name, log]);
    });
}

export function planFavourites(logs: PlannedLog[], random: Random): string[] {
  const rated = logs.filter((log) => log.rating);
  if (rated.length < 4 || random() < 0.25) return [];
  return rated.sort((a, b) => b.rating! - a.rating!).slice(0, 4).map((log) => log.slug);
}
