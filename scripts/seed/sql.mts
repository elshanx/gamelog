import { execFileSync } from "node:child_process";
import type { Config } from "./config.mts";

export function sql({ database, psql }: Config, statements: string): string[] {
  const args = [
    "-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", "--single-transaction",
    "-h", database.hostname.replace(/[[\]]/g, ""),
    "-p", database.port || "5432",
    "-d", database.pathname.slice(1),
    ...(database.username ? ["-U", decodeURIComponent(database.username)] : []),
  ];
  const output = execFileSync(psql, args, {
    input: statements,
    encoding: "utf8",
    env: { PATH: process.env.PATH, PGPASSWORD: decodeURIComponent(database.password) },
  });
  return output.split("\n").filter(Boolean);
}
