"use client";

import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { SEARCH_ID } from "@/components/site-search";

export function LogGameLink({ className }: { className: string }) {
  return (
    <Link href="/games" onClick={() => document.getElementById(SEARCH_ID)?.focus()} className={`${buttonClass("primary")} ${className}`}>
      Log a game
    </Link>
  );
}
