import { setTimeout as sleep } from "node:timers/promises";

export type Response<T> = { data: T; session: string };

export async function send<T>(api: string, method: string, path: string, body?: unknown, session = ""): Promise<Response<T>> {
  for (;;) {
    const response = await fetch(`${api}${path}`, {
      method,
      headers: { "Content-Type": "application/json", Cookie: session },
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: "error",
    });
    if (response.status === 429) {
      await sleep(Number(response.headers.get("Retry-After") ?? 1) * 1000);
      continue;
    }
    const text = await response.text();
    if (!response.ok) throw new Error(`${method} ${path} answered ${response.status}: ${text.slice(0, 200)}`);
    return {
      data: (text ? JSON.parse(text) : undefined) as T,
      session: response.headers.getSetCookie()[0]?.split(";")[0] ?? session,
    };
  }
}
