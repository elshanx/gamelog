const GAME_PATH = /^\/games\/(?!\.{1,2}$)(?:[A-Za-z0-9_.!~*'()-]|%[0-9A-Fa-f]{2})+$/;

const BROWSE_PATH = /^(?:\/|\/activity(?:\?tab=friends)?|\/games(?:\?(?:list=(?:new|announced|all)|q=[A-Za-z0-9*._+%-]+))?)$/;

const PROFILE_PATH = /^\/u\/[a-z0-9_]{3,30}(?:\?[A-Za-z0-9=&._%+-]*)?$/;

export function gamePath(slug: string): string {
  return `/games/${encodeURIComponent(slug)}`;
}

export function returnPath(value: unknown): string | null {
  return typeof value === "string" && [GAME_PATH, BROWSE_PATH, PROFILE_PATH].some((path) => path.test(value))
    ? value
    : null;
}

export function authHref(page: "/login" | "/signup", next: unknown): string {
  const path = returnPath(next);
  return path ? `${page}?next=${encodeURIComponent(path)}` : page;
}

export function gameSlugFrom(path: string | null): string | null {
  if (!path || !GAME_PATH.test(path)) return null;
  try {
    return decodeURIComponent(path.slice("/games/".length));
  } catch {
    return null;
  }
}
