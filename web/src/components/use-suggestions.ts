import { useRef, useState } from "react";
import type { GameSummary } from "@/lib/games";
import { gameQuery } from "@/lib/suggestions";

const TYPING_PAUSE = 250;

async function fetchSuggestions(query: string, signal: AbortSignal): Promise<GameSummary[]> {
  try {
    const response = await fetch(`/search-suggestions?q=${encodeURIComponent(query)}`, { signal });
    return response.ok ? (await response.json()).games : [];
  } catch {
    return [];
  }
}

export function useSuggestions() {
  const [games, setGames] = useState<GameSummary[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const request = useRef<AbortController>(undefined);

  function suggest(text: string) {
    clearTimeout(timer.current);
    request.current?.abort();
    const query = gameQuery(text);
    if (!query) return setGames([]);
    const controller = new AbortController();
    request.current = controller;
    timer.current = setTimeout(async () => {
      const found = await fetchSuggestions(query, controller.signal);
      if (!controller.signal.aborted) setGames(found);
    }, TYPING_PAUSE);
  }

  return { games, suggest };
}
