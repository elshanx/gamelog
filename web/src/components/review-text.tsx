import { ClampedText } from "@/components/clamped-text";
import { ToneIcon } from "@/components/tone-icon";

type ReviewTextProps = { text: string; hidden: boolean; clamp: "line-clamp-3" | "line-clamp-5"; className: string };

export function ReviewText({ text, hidden, clamp, className }: ReviewTextProps) {
  return (
    <>
      {hidden && (
        <p className="mt-0.5 text-warning">
          <ToneIcon tone="warning" />
          Moderators hid this review.{text && " Only you can see it."}
        </p>
      )}
      {text && (
        <div className={`mt-0.5 text-soft ${className}`}>
          <ClampedText text={text} clamp={clamp} />
        </div>
      )}
    </>
  );
}
