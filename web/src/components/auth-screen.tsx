import { unstable_rethrow } from "next/navigation";
import type { ReactNode } from "react";
import { AuthForm } from "@/components/auth-form";
import { AuthHeader } from "@/components/auth-header";
import type { FieldsFormSpec } from "@/components/fields-form";
import { GameCover } from "@/components/game-cover";
import { redirectIfSignedIn } from "@/lib/auth";
import { getGame, type Game } from "@/lib/games";
import { firstParam } from "@/lib/params";
import { authHref, gameSlugFrom, returnPath } from "@/lib/return-path";
import { TextLink } from "@/components/text-link";

export type AuthSearchParams = Promise<{ next?: string | string[] }>;

type AuthScreenProps = FieldsFormSpec & {
  searchParams: AuthSearchParams;
  title: string;
  intro: string;
  other: { page: "/login" | "/signup"; question: string; label: string };
  help?: ReactNode;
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

export async function AuthScreen({ searchParams, title, intro, other, help, ...form }: AuthScreenProps) {
  const next = returnPath(firstParam((await searchParams).next));
  await redirectIfSignedIn(next);
  const game = await returnGame(next);
  return (
    <AuthForm
      {...form}
      hidden={next ? { next } : undefined}
      header={
        <AuthHeader
          title={title}
          intro={game ? `Then straight back to ${game.name.replace(/\.$/, "")}.` : intro}
          cover={game && <GameCover name={game.name} coverUrl={game.coverUrl} sizes="4rem" className="w-16 shrink-0" eager />}
        />
      }
      footer={
        <div className="text-mute">
          <p>
            {other.question} <TextLink href={authHref(other.page, next)}>{other.label}</TextLink>
          </p>
          {help}
        </div>
      }
    />
  );
}
