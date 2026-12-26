"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { NativeSelect } from "@/components/ui/native-select";
import { plural } from "@/lib/format";
import { formatHearts, MAX_RATING, type LogStatus } from "@/lib/log";
import type { LibraryQuery } from "@/lib/social";
import { profileHref, SORT_NAMES, sortsFor } from "./profile-info";

type LibraryFiltersProps = { username: string; view: { tab: LogStatus } & LibraryQuery; total: number };

const RATINGS = Array.from({ length: MAX_RATING }, (_, index) => MAX_RATING - index);

export function LibraryFilters({ username, view, total }: LibraryFiltersProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const show = (changes: Partial<LibraryQuery>) =>
    startTransition(() => router.push(profileHref(username, { ...view, ...changes, page: 1 }), { scroll: false }));
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2" aria-busy={pending}>
      <p className="mr-auto text-mute">{plural(total, "game")}</p>
      <NativeSelect
        aria-label="Sort by"
        value={view.sort}
        onChange={(event) => show({ sort: sortsFor(view.tab).find((sort) => sort === event.target.value) })}
      >
        {sortsFor(view.tab).map((sort) => (
          <option key={sort} value={sort}>
            {SORT_NAMES[sort]}
          </option>
        ))}
      </NativeSelect>
      {view.tab !== "backlog" && (
        <NativeSelect
          aria-label="Filter by rating"
            value={view.rating ?? ""}
          onChange={(event) => show({ rating: Number(event.target.value) || null })}
        >
          <option value="">Any rating</option>
          {RATINGS.map((rating) => (
            <option key={rating} value={rating}>
              {plural(Number(formatHearts(rating)), "heart")}
            </option>
          ))}
        </NativeSelect>
      )}
    </div>
  );
}
