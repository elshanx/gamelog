import { likeLogAction } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";
import { plural } from "@/lib/format";

type LikeControlProps = { logId: number; count: number; liked: boolean; canLike: boolean };

function Tally({ count, liked, label }: { count: number; liked: boolean; label: string }) {
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={`size-4 ${liked ? "fill-current text-blue" : "fill-none"}`}
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path d="M8 13.5 2.8 8.6a3.1 3.1 0 0 1 4.4-4.4l.8.8.8-.8a3.1 3.1 0 0 1 4.4 4.4z" />
      </svg>
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{label}</span>
    </>
  );
}

export function LikeControl({ logId, count, liked, canLike }: LikeControlProps) {
  const likes = plural(count, "like");
  if (!canLike) {
    return (
      <p className="flex items-center gap-2 text-sm text-ink-muted tabular-nums">
        <Tally count={count} liked={liked} label={likes} />
      </p>
    );
  }
  return (
    <form action={likeLogAction.bind(null, logId, !liked)} className="-mx-2 -my-2.5 flex">
      <SubmitButton variant="quiet" pendingLabel="Saving">
        <Tally count={count} liked={liked} label={`${liked ? "Unlike" : "Like"}, ${likes}`} />
      </SubmitButton>
    </form>
  );
}
