import { loadConfig, root, SEED_DOMAIN } from "./config.mts";
import { sql } from "./sql.mts";
import { cachedSlugs, loadCatalog } from "./catalog.mts";
import { createAccounts, createFavourites, createFollows, createLikes, createLogs } from "./write.mts";
import { planLogs } from "./plan-logs.mts";
import { planFavourites, planFollows, planLikes } from "./plan-social.mts";
import { followAsDemo } from "./demo.mts";
import { writeAvatars } from "./avatars.mts";
import { seeded } from "./random.mts";
import { people as caucasusEurope } from "./data/people-caucasus-europe.mts";
import { people as asiaMideastAfrica } from "./data/people-asia-mideast-africa.mts";
import { people as regulars } from "./data/people-regulars.mts";
import { people as stress } from "./data/people-stress.mts";
import { reviewSets } from "./data/reviews/sets.mts";
import { stressReviews } from "./data/reviews/stress.mts";
import { readFileSync } from "node:fs";

const USAGE = `Fills a LOCAL gamelog database with about 100 invented players. Development only.

  node scripts/seed/main.mts

Needs the API on http://localhost:8080 and Postgres. It reads DATABASE_URL from api/.env.
API_URL, DATABASE_URL and PSQL override the defaults. Anything but localhost is refused.
A run deletes every account with an @${SEED_DOMAIN} email and creates them again.
Every seeded account has the password "sim-local-seeded", except gunel_ex (the very large
library), whose password is "sim-local-gunel_ex".`;

async function main() {
  const config = loadConfig();
  const random = seeded(2026);
  const regularPeople = [...caucasusEurope, ...asiaMideastAfrica, ...regulars];
  const people = [...regularPeople, ...stress];

  sql(config, `delete from users where email::text like '%@${SEED_DOMAIN}';`);
  const games = await loadCatalog(config);
  const sessions = await createAccounts(config, people);
  console.log(`accounts: ${sessions.size}`);

  const libraries = planLogs(people, reviewSets, stressReviews, games, random);
  const heavy = libraries.get("gunel_ex")!;
  for (const slug of cachedSlugs(config).filter((slug) => !heavy.has(slug))) {
    heavy.set(slug, { username: "gunel_ex", slug, status: "backlog", review: "" });
  }
  const logs = people.flatMap(([username]) => [...libraries.get(username)!.values()]);
  const ids = await createLogs(config.api, sessions, logs);
  console.log(`logs: ${ids.size}`);

  const follows = planFollows(people, random);
  await createFollows(config.api, sessions, follows);
  const likes = planLikes(people, logs, random).map(([username, log]): [string, number] => [username, ids.get(log)!]);
  await createLikes(config.api, sessions, likes);
  console.log(`follows: ${follows.length}, likes: ${likes.length}`);

  const favourites = people.map(([username]): [string, string[]] => [username, planFavourites([...libraries.get(username)!.values()], random)]);
  await createFavourites(config.api, sessions, favourites.filter(([, slugs]) => slugs.length));
  await followAsDemo(config.api, regularPeople, stress, random);

  const avatars = writeAvatars(people).map(([username, url]) => `update users set avatar_url = '${url}' where username = '${username}';`);
  sql(config, [readFileSync(new URL("scripts/seed/dates.sql", root), "utf8"), ...avatars].join("\n"));
  console.log(`avatars: ${avatars.length}`);
}

if (process.argv.includes("--help")) console.log(USAGE);
else await main();
