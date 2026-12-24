"use client";

import { useFormStatus } from "react-dom";
import { likeLogAction } from "@/app/actions";

type GgButtonProps = {
  logId: number;
  count: number;
  liked: boolean;
  canGive: boolean;
  name: string;
  returnTo?: string;
};

const PILL = "inline-flex min-h-11 items-center gap-2 rounded-full px-5 tabular-nums";

function GgMark({ count }: { count: number }) {
  return (
    <>
      <span aria-hidden="true" className="display text-[1.0625rem] italic">
        GG
      </span>
      <span aria-hidden="true" className="min-w-[2ch] text-left font-semibold">
        {count}
      </span>
    </>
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
      className={`${PILL} cursor-pointer bg-panel/92 text-ink ring-1 ring-rule transition-transform duration-150 ease-snap ring-inset active:scale-97 aria-pressed:bg-accent aria-pressed:text-deep`}
    >
      <GgMark count={shown} />
    </button>
  );
}

export function GgButton({ logId, count, liked, canGive, name, returnTo }: GgButtonProps) {
  if (!canGive) {
    return (
      <p className={`${PILL} px-0 text-mute`}>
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
