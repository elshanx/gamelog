import { readFileSync } from "node:fs";
import { localUrl } from "./guard.mts";

export const root = new URL("../../", import.meta.url);

export const SEED_DOMAIN = "seed.example.test";

export function passwordFor(username: string): string {
  return username === "gunel_ex" ? "sim-local-gunel_ex" : "sim-local-seeded";
}

export function localFileValue(path: string, pattern: RegExp): string | undefined {
  try {
    return readFileSync(new URL(path, root), "utf8").match(pattern)?.[1].trim();
  } catch {
    return undefined;
  }
}

export function loadConfig() {
  const database = process.env.DATABASE_URL ?? localFileValue("api/.env", /^DATABASE_URL=(.*)$/m) ?? "";
  return {
    api: localUrl(process.env.API_URL ?? "http://localhost:8080", "API_URL").origin,
    database: localUrl(database, "DATABASE_URL"),
    psql: process.env.PSQL ?? "/Applications/Postgres.app/Contents/Versions/latest/bin/psql",
  };
}

export type Config = ReturnType<typeof loadConfig>;
