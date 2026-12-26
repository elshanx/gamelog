import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { AuthForm, type AuthFormSpec } from "@/components/auth-form";
import { GameCover } from "@/components/game-cover";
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
    <AuthForm
      {...form}
      next={next}
      header={
        <header className="flex items-center gap-3 border-b border-rule pb-3">
          {game && <GameCover name={game.name} coverUrl={game.coverUrl} sizes="4rem" className="w-16 shrink-0" eager />}
          <div className="min-w-0">
            <h1 className="text-xl font-bold">{title}</h1>
            <p className="wrap-anywhere text-mute">{game ? `Then straight back to ${game.name.replace(/\.$/, "")}.` : intro}</p>
          </div>
        </header>
      }
      footer={
        <p className="text-mute">
          {other.question}{" "}
          <Link href={authHref(other.page, next)} className="link inline-flex min-h-11 items-center font-semibold">
            {other.label}
          </Link>
        </p>
      }
    />
  );
}
