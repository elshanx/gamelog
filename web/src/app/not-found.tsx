import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { LostScreen } from "@/components/lost-screen";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <LostScreen mark="404" title="Page not found" message="There is nothing at this address. The game or player may have a different name.">
      <Link href="/games" className={buttonClass("primary")}>
        Search games
      </Link>
      <Link href="/" className={buttonClass("secondary")}>
        Go home
      </Link>
    </LostScreen>
  );
}
