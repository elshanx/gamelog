import { HeartIcon } from "@/components/heart-icon";
import { formatHearts } from "@/lib/log";

export function SpineScore({ rating }: { rating: number }) {
  return (
    <span aria-hidden="true" className="spine-score">
      <HeartIcon className="w-3 fill-current stroke-current" />
      {formatHearts(rating)}
    </span>
  );
}
