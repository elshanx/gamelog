import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { DateText } from "@/components/date-text";
import { GameCover } from "@/components/game-cover";
import { Hearts } from "@/components/hearts";
import { gameHref } from "@/lib/params";
import type { ShelfGame } from "@/lib/shelf";
import { IconButton } from "./icon-button";

type SpineDetailProps = { game: ShelfGame; focus: boolean; onClose: () => void };

const takeFocus = (node: HTMLElement | null) => node?.focus({ preventScroll: true });

export function SpineDetail({ game: { slug, name, coverUrl, rating, date, review }, focus, onClose }: SpineDetailProps) {
  return (
    <section ref={focus ? takeFocus : undefined} tabIndex={-1} className="spine-detail" aria-label={name}>
      <GameCover name={name} coverUrl={coverUrl} sizes="8rem" className="spine-detail-cover" eager />
      <div className="min-w-0 flex-1">
        <h3 className="display pr-11 text-lg wrap-anywhere sm:text-2xl">{name}</h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-mute">
          {rating !== null && <Hearts rating={rating} size="m" />}
          <span>
            Logged as played <DateText value={date} />
          </span>
        </p>
        {review && <p className="mt-2 line-clamp-2 max-w-[60ch] wrap-anywhere sm:line-clamp-3">{review}</p>}
        <Link href={gameHref(slug)} className={`${buttonClass("primary")} mt-3`}>
          Open game page
        </Link>
      </div>
      <IconButton icon="close" label="Close" className="absolute top-2 right-2" onClick={onClose} />
    </section>
  );
}
