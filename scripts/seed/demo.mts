import { send } from "./client.mts";
import { localFileValue } from "./config.mts";
import { createFollows, type Sessions } from "./write.mts";
import { sample, type Random } from "./random.mts";
import type { Person } from "./data/types.mts";

export async function followAsDemo(api: string, people: Person[], stress: Person[], random: Random) {
  const password = localFileValue(".dev-account", /^password:\s*(.*)$/m);
  if (!password) {
    console.warn("skipped demo follows: no password in .dev-account");
    return;
  }
  const { session } = await send(api, "POST", "/v1/auth/login", { login: "demo", password });
  const followed = [...stress, ...sample(random, people, 34)];
  const sessions: Sessions = new Map([["demo", session]]);
  await createFollows(api, sessions, followed.map(([username]) => ["demo", username]));
}
