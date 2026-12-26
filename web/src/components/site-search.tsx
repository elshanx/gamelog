"use client";

import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { fieldClass } from "@/components/class-names";
import { MAX_QUERY_LENGTH } from "@/lib/validation";

export const SEARCH_ID = "site-search";

function QuerySync() {
  const path = usePathname();
  const params = useSearchParams();
  const query = path === "/games" ? (params.get("q") ?? "") : "";

  useEffect(() => {
    const input = document.getElementById(SEARCH_ID);
    if (input instanceof HTMLInputElement) input.value = query;
  }, [query]);

  return null;
}

export function SiteSearch({ className }: { className: string }) {
  return (
    <Form action="/games" role="search" className={className}>
      <label htmlFor={SEARCH_ID} className="sr-only">
        Search games
      </label>
      <input
        id={SEARCH_ID}
        name="q"
        type="search"
        required
        maxLength={MAX_QUERY_LENGTH}
        enterKeyHint="search"
        placeholder="Search games"
        className={fieldClass}
      />
      <Suspense fallback={null}>
        <QuerySync />
      </Suspense>
    </Form>
  );
}
