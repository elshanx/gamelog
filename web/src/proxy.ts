import { NextResponse, type NextRequest } from "next/server";

const LOOKUP_TIMEOUT = 1500;

export const config = {
  matcher: [
    {
      source: "/games/:slug",
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-action" },
      ],
    },
  ],
};

async function isMissing(slug: string): Promise<boolean> {
  try {
    const response = await fetch(`${process.env.API_URL}/v1/games/${slug}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT),
    });
    return response.status === 404;
  } catch {
    return false;
  }
}

export async function proxy({ nextUrl, url }: NextRequest) {
  if (await isMissing(nextUrl.pathname.slice("/games/".length))) {
    return NextResponse.rewrite(new URL("/_missing-game", url), { status: 404 });
  }
}
