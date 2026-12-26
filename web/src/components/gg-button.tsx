"use client";

import { useFormStatus } from "react-dom";
import { likeLogAction } from "@/app/actions";
import { ToneIcon } from "@/components/tone-icon";

type GgButtonProps = {
  logId: number;
  count: number;
  liked: boolean;
  canGive: boolean;
  name: string;
  returnTo?: string;
};

const PILL = "inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-field px-2 text-xs tabular-nums pointer-fine:min-h-7";

function GgMark({ count, given }: { count: number; given?: boolean }) {
  return (
    <span aria-hidden="true">
      {given && <ToneIcon tone="success" />}
      <span className="font-bold">GG</span>
      {count > 0 && ` ${count}`}
    </span>
  );
}

function GgToggle({ count, liked, name }: Pick<GgButtonProps, "count" | "liked" | "name">) {
  const { pending } = useFormStatus();
  const given = pending ? !liked : liked;
  const shown = count + Number(given) - Number(liked);
  return (
    <button
      type="submit"
      aria-pressed={given}
      aria-disabled={pending}
      aria-label={`GG ${name}’s log, ${shown} so far`}
      onClick={(event) => pending && event.preventDefault()}
      className={`${PILL} cursor-pointer text-ink ring-1 ring-rule ring-inset aria-pressed:text-accent aria-pressed:ring-accent`}
    >
      <GgMark count={shown} given={given} />
    </button>
  );
}

export function GgButton({ logId, count, liked, canGive, name, returnTo }: GgButtonProps) {
  if (!canGive) {
    if (count === 0) return null;
    return (
      <p className={`${PILL} justify-start px-0 text-mute`}>
        <GgMark count={count} />
        <span className="sr-only">{count} GG</span>
      </p>
    );
  }
  return (
    <form action={likeLogAction.bind(null, logId, !liked, returnTo)} className="flex">
      <GgToggle count={count} liked={liked} name={name} />
    </form>
  );
}
