"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { GameRoom } from "@/components/game-room";
import type { ShelfGame } from "@/lib/shelf";

export type StageGame = Pick<ShelfGame, "slug" | "theme" | "artworkUrl" | "coverUrl">;

const Takeover = createContext<(game: StageGame | null) => void>(() => undefined);

export function useTakeover() {
  return useContext(Takeover);
}

export function ProfileStage({ lead, children }: { lead: StageGame | undefined; children: ReactNode }) {
  const [taken, setTaken] = useState<StageGame | null>(null);
  return (
    <Takeover value={setTaken}>
      <GameRoom game={taken ?? lead} />
      {children}
    </Takeover>
  );
}
