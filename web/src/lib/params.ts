type QueryValue = string | null | undefined;

export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function gameHref(slug: string): string {
  return `/games/${encodeURIComponent(slug)}`;
}

export function profilePath(username: string): string {
  return `/u/${encodeURIComponent(username)}`;
}

export function withQuery(path: string, params: Record<string, QueryValue>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) query.set(key, value);
  }
  const search = query.toString();
  return search ? `${path}?${search}` : path;
}
