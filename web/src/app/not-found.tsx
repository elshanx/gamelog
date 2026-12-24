import type { Metadata } from "next";
import Link from "next/link";
import { NarrowColumn } from "@/components/narrow-column";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <NarrowColumn title="Page not found">
      <p>There is nothing at this address. The game or player may have a different name.</p>
      <p>
        <Link href="/games" className="link">
          Search games
        </Link>{" "}
        or{" "}
        <Link href="/" className="link">
          go home
        </Link>
        .
      </p>
    </NarrowColumn>
  );
}
