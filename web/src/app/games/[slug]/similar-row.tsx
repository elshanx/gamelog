"use client";

import { useState } from "react";
import { GameTiles, type TileViewer } from "@/components/game-tiles";
import type { GameListItem } from "@/lib/games";

export function SimilarRow({ games, viewer }: { games: GameListItem[]; viewer: TileViewer }) {
  const [places] = useState(() => new Map(games.map((game, index) => [game.slug, index])));
  const inFirstOrder = games.toSorted((a, b) => (places.get(a.slug) ?? 0) - (places.get(b.slug) ?? 0));
  return <GameTiles games={inFirstOrder} layout="column" viewer={viewer} lazy />;
}
