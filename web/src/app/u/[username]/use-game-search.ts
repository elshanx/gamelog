import { useRef, useState, useTransition } from "react";
import type { GamePage } from "@/lib/social";
import { searchMyGamesAction } from "./actions";

const DEBOUNCE_MS = 250;

export function useGameSearch(initial: GamePage) {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState({ ...initial, page: 1, failed: false });
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef("");

  const load = (text: string, page: number) =>
    startTransition(async () => {
      const result = await searchMyGamesAction(text, page).catch(() => null);
      if (latest.current !== text) return;
      setShown((current) => {
        if (!result) return { ...current, failed: true };
        if (page === 1) return { ...result, page, failed: false };
        return { games: [...current.games, ...result.games], total: result.total || current.games.length, page, failed: false };
      });
    });

  const search = (text: string) => {
    setQuery(text);
    latest.current = text;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => load(text, 1), DEBOUNCE_MS);
  };

  return { ...shown, query, pending, search, more: () => load(query, shown.page + 1) };
}
