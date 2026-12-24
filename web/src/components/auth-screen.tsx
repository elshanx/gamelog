import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { AuthForm, type AuthFormSpec } from "@/components/auth-form";
import { GameRoom } from "@/components/game-room";
import { redirectIfSignedIn } from "@/lib/auth";
import { getGame, type Game } from "@/lib/games";
import { firstParam } from "@/lib/params";
import { authHref, gameSlugFrom, returnPath } from "@/lib/return-path";

export type AuthSearchParams = Promise<{ next?: string | string[] }>;

type AuthScreenProps = AuthFormSpec & {
  searchParams: AuthSearchParams;
  title: string;
  intro: string;
  other: { page: "/login" | "/signup"; question: string; label: string };
};

async function returnGame(path: string | null): Promise<Game | null> {
  const slug = gameSlugFrom(path);
  if (!slug) return null;
  try {
    return await getGame(slug);
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export async function AuthScreen({ searchParams, title, intro, other, ...form }: AuthScreenProps) {
  const next = returnPath(firstParam((await searchParams).next));
  await redirectIfSignedIn(next);
  const game = await returnGame(next);
  return (
    <>
      <GameRoom game={game ?? undefined} />
      <AuthForm
        {...form}
        next={next}
        game={game && { name: game.name, coverUrl: game.coverUrl, theme: game.theme }}
        header={
          <header className="pool">
            <h1 className="display text-5xl sm:text-6xl">{title}</h1>
            <p className="mt-3 text-lg wrap-anywhere text-mute">{game ? `Then straight back to ${game.name}.` : intro}</p>
          </header>
        }
        footer={
          <p className="auth-switch">
            {other.question}{" "}
            <Link href={authHref(other.page, next)} className="link inline-flex min-h-11 items-center font-semibold">
              {other.label}
            </Link>
          </p>
        }
      />
    </>
  );
}
