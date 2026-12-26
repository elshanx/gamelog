"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { SEARCH_ID } from "@/components/site-search";

export function LogGameLink({ className }: { className: string }) {
  return (
    <Link href="/games" onClick={() => document.getElementById(SEARCH_ID)?.focus()} className={buttonVariants({ className })}>
      Log a game
    </Link>
  );
}
