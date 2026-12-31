import { MAX_QUERY_LENGTH } from "@/lib/validation";

const MIN_QUERY_LENGTH = 2;

export function gameQuery(text: string): string | null {
  const query = text.trim();
  return query.length >= MIN_QUERY_LENGTH && query.length <= MAX_QUERY_LENGTH ? query : null;
}
