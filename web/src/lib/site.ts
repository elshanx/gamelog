import type { Metadata } from "next";

export const SITE_URL = process.env.SITE_URL || "http://localhost:3000";

export const SITE_NAME = "gamelog";

export const SITE_DESCRIPTION = "Keep a diary of the games you play. Rate them, review them and see what your friends play.";

export const SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "gamelog, a diary of the games you play" };

export function openGraph(title: string, description: string, image?: string): Metadata["openGraph"] {
  return { siteName: SITE_NAME, type: "website", title, description, images: [image || SHARE_IMAGE] };
}
