import { pick, sample, type Random } from "./random.mts";
import type { Person, Review, ReviewSet } from "./data/types.mts";

export type Status = "played" | "playing" | "backlog";
export type Game = { slug: string; released: boolean; weight: number };
export type PlannedLog = { username: string; slug: string; status: Status; rating?: number; review: string };
export type Libraries = Map<string, Map<string, PlannedLog>>;

const RATINGS = [2, 3, 4, 5, 5, 6, 6, 7, 7, 7, 8, 8, 8, 8, 9, 9, 9, 10, 10];

function add(libraries: Libraries, username: string, slug: string, [rating, , review]: Review) {
  libraries.get(username)?.set(slug, { username, slug, status: "played", rating, review });
}

function assignReviews(libraries: Libraries, people: Person[], sets: ReviewSet[], random: Random) {
  const given = new Map(people.map(([username]) => [username, 0]));
  const reviews = sets.flatMap(({ slug, reviews }) => reviews.map((review) => ({ slug, review })));
  for (const { slug, review } of reviews) {
    const free = people.filter(([username, , , size]) => size > 0 && !libraries.get(username)!.has(slug));
    const speakers = free.filter(([, , lang]) => lang === review[1]);
    const pool = speakers.length ? speakers : free;
    const fewest = Math.min(...pool.map(([username]) => given.get(username)!));
    const [username] = pick(random, pool.filter(([name]) => given.get(name) === fewest));
    add(libraries, username, slug, review);
    given.set(username, fewest + 1);
  }
}

function randomLog(username: string, { slug, released }: Game, random: Random): PlannedLog {
  const roll = random();
  const status = !released || roll > 0.74 ? "backlog" : roll > 0.62 ? "playing" : "played";
  const rated = status === "played" ? random() < 0.8 : status === "playing" && random() < 0.2;
  return { username, slug, status, rating: rated ? pick(random, RATINGS) : undefined, review: "" };
}

export function planLogs(people: Person[], sets: ReviewSet[], own: Record<string, ReviewSet>, games: Game[], random: Random): Libraries {
  const libraries: Libraries = new Map(people.map(([username]) => [username, new Map()]));
  Object.entries(own).forEach(([username, { slug, reviews }]) => add(libraries, username, slug, reviews[0]));
  assignReviews(libraries, people, sets, random);
  for (const [username, , , size] of people) {
    const library = libraries.get(username)!;
    const free = games.filter(({ slug }) => !library.has(slug));
    sample(random, free, Math.max(0, size - library.size), (game) => game.weight)
      .forEach((game) => library.set(game.slug, randomLog(username, game, random)));
  }
  return libraries;
}
