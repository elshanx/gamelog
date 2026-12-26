const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function localUrl(value: string, label: string): URL {
  const url = URL.parse(value);
  if (!url || !LOCAL_HOSTS.has(url.hostname)) {
    throw new Error(`${label} must point at localhost. The seed script only touches local data.`);
  }
  return url;
}
