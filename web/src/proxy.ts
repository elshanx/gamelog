import { NextResponse, type NextRequest } from "next/server";

const LOOKUP_TIMEOUT = 1500;

const API_SECTIONS: Record<string, string> = { games: "games", u: "users" };

export const config = {
  matcher: [
    {
      source: "/(games|u)/:id",
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-action" },
      ],
    },
  ],
};

async function isMissing(path: string): Promise<boolean> {
  try {
    const response = await fetch(`${process.env.API_URL}/v1/${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT),
    });
    return response.status === 404 || response.status === 400;
  } catch {
    return false;
  }
}

export async function proxy({ nextUrl, url }: NextRequest) {
  const [, section, id] = nextUrl.pathname.split("/");
  if (await isMissing(`${API_SECTIONS[section]}/${id}`)) {
    return NextResponse.rewrite(new URL("/_missing", url), { status: 404 });
  }
}
