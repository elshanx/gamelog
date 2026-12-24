"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { SourceBackdrop } from "@/components/source-backdrop";
import { ThemeStyle } from "@/components/theme-style";
import { backdropFor } from "@/lib/backdrop-image";
import type { ShelfGame } from "@/lib/shelf";

export type StageGame = Pick<ShelfGame, "slug" | "theme" | "artworkUrl" | "coverUrl">;

const Takeover = createContext<(game: StageGame | null) => void>(() => undefined);

export function useTakeover() {
  return useContext(Takeover);
}

export function ProfileStage({ lead, children }: { lead: StageGame | undefined; children: ReactNode }) {
  const [taken, setTaken] = useState<StageGame | null>(null);
  const game = taken ?? lead;
  return (
    <Takeover value={setTaken}>
      <ThemeStyle theme={game?.theme ?? null} />
      <SourceBackdrop source={backdropFor(game)} />
      {children}
    </Takeover>
  );
}
