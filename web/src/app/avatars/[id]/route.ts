const AVATAR_KEY = /^[A-Za-z0-9_-]{43}$/;

const FORWARDED = ["content-type", "cache-control", "etag", "x-content-type-options"];

export async function GET(request: Request, { params }: RouteContext<"/avatars/[id]">) {
  const { id } = await params;
  if (!AVATAR_KEY.test(id)) return new Response(null, { status: 404 });

  const etag = request.headers.get("if-none-match");
  const upstream = await fetch(`${process.env.API_URL}/v1/avatars/${id}`, {
    cache: "no-store",
    headers: etag ? { "If-None-Match": etag } : {},
  });
  const headers = new Headers();
  for (const name of FORWARDED) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(upstream.body, { status: upstream.status, headers });
}
