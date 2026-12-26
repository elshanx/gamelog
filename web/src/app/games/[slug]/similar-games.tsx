import { Section } from "@/components/section";
import { loadSimilarGames } from "@/lib/games";
import { gameHref } from "@/lib/params";
import { SimilarRow } from "./similar-row";

export async function SimilarGames({ slug, signedIn }: { slug: string; signedIn: boolean }) {
  const games = await loadSimilarGames(slug);
  if (games.length === 0) return null;
  return (
    <Section title="Similar games">
      <SimilarRow key={slug} games={games} viewer={{ signedIn, returnTo: gameHref(slug) }} />
    </Section>
  );
}
