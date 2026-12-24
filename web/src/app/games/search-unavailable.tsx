"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { buttonClass } from "@/components/class-names";
import { SearchNotice } from "./search-notice";

export function SearchUnavailable() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <SearchNotice title="Search is unavailable">
      <p role="alert">The game database did not answer. Your search is still in the box.</p>
      <button
        type="button"
        className={buttonClass("primary")}
        aria-disabled={pending}
        onClick={() => !pending && startTransition(() => router.refresh())}
      >
        {pending ? "Trying again" : "Try again"}
      </button>
    </SearchNotice>
  );
}
