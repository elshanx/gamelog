import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { withQuery } from "@/lib/params";
import { gamePath } from "@/lib/return-path";
import type { LogPage } from "@/lib/social";
import { Review } from "./review";

type ReviewsProps = { slug: string; page: LogPage | null; older: boolean; viewerId: number | undefined };

function ReviewRows({ page, slug, older, viewerId }: Omit<ReviewsProps, "page"> & { page: LogPage | null }) {
  if (!page) {
    return (
      <p role="alert" className="py-5">
        Reviews could not load.{" "}
        <a href={gamePath(slug)} className="link">
          Try again
        </a>
      </p>
    );
  }
  if (page.items.length === 0) {
    return (
      <p className="py-5 text-mute">
        {older ? "No older reviews." : "No reviews yet. "}
        {!older && (
          <a href="#log" className="link">
            Yours would be the first.
          </a>
        )}
      </p>
    );
  }
  return (
    <ul className="divide-y divide-rule">
      {page.items.map((log) => (
        <li key={log.id}>
          <Review log={log} viewerId={viewerId} />
        </li>
      ))}
    </ul>
  );
}

export function Reviews(props: ReviewsProps) {
  const { slug, page, older } = props;
  const path = gamePath(slug);
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-6">
      <h2 id="reviews-title" className="display text-[2.2rem]">
        Reviews
      </h2>
      <ReviewRows {...props} />
      {(older || page?.nextCursor) && (
        <nav aria-label="Review pages" className="mt-4 flex flex-wrap gap-3">
          {older && (
            <Link href={`${path}#reviews`} className={buttonClass("secondary")}>
              Newest reviews
            </Link>
          )}
          {page?.nextCursor && (
            <Link href={`${withQuery(path, { cursor: page.nextCursor })}#reviews`} className={buttonClass("secondary")}>
              Older reviews
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
