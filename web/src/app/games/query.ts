import { MAX_QUERY_LENGTH } from "@/lib/validation";

export type SearchQuery = { kind: "blank" } | { kind: "too-long" } | { kind: "ok"; text: string };

export function parseQuery(raw: string | undefined): SearchQuery {
  const text = raw?.trim().replace(/\s+/g, " ") ?? "";
  if (text === "") return { kind: "blank" };
  return [...text].length > MAX_QUERY_LENGTH ? { kind: "too-long" } : { kind: "ok", text };
}
