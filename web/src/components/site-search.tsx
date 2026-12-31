"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { SearchSuggestions } from "@/components/search-suggestions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSuggestions } from "@/components/use-suggestions";
import type { GameSummary } from "@/lib/games";
import { MAX_QUERY_LENGTH } from "@/lib/validation";

export const SEARCH_ID = "site-search";

function QuerySync({ onQuery }: { onQuery: (query: string) => void }) {
  const path = usePathname();
  const params = useSearchParams();
  const query = path === "/games" ? (params.get("q") ?? "") : "";

  useEffect(() => onQuery(query), [path, query, onQuery]);

  return null;
}

export function SiteSearch({ className }: { className: string }) {
  const [text, setText] = useState("");
  const { games, suggest } = useSuggestions();

  function type(value: string) {
    setText(value);
    suggest(value);
  }

  function leave() {
    type("");
    document.getElementById(SEARCH_ID)?.blur();
  }

  return (
    <Form action="/games" role="search" className={className}>
      <Label htmlFor={SEARCH_ID} className="sr-only">
        Search games
      </Label>
      <Autocomplete.Root
        items={games}
        filter={null}
        itemToStringValue={(game: GameSummary) => game.name}
        value={text}
        onValueChange={(value, { reason }) => reason !== "item-press" && type(value)}
      >
        <Autocomplete.Input
          render={<Input />}
          id={SEARCH_ID}
          name="q"
          type="search"
          required
          maxLength={MAX_QUERY_LENGTH}
          enterKeyHint="search"
          placeholder="Search games"
        />
        <SearchSuggestions games={games} onPick={leave} />
      </Autocomplete.Root>
      <Suspense fallback={null}>
        <QuerySync onQuery={setText} />
      </Suspense>
    </Form>
  );
}
