import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Section } from "@/components/section";
import { ToneIcon } from "@/components/tone-icon";
import { withQuery } from "@/lib/params";
import { gamePath } from "@/lib/return-path";
import type { LogPage } from "@/lib/social";
import { Review } from "./review";

type ReviewsProps = { slug: string; page: LogPage | null; older: boolean; viewerId: number | undefined };

function ReviewRows({ page, slug, older, viewerId }: ReviewsProps) {
  if (!page) {
    return (
      <p role="alert" className="py-4 text-danger">
        <ToneIcon tone="danger" />
        Reviews could not load.{" "}
        <a href={gamePath(slug)} className="link">
          Try again
        </a>
      </p>
    );
  }
  if (page.items.length === 0) {
    return <p className="py-4 text-mute">{older ? "No older reviews." : "No reviews yet. Yours would be the first."}</p>;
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
    <div id="reviews" className="scroll-mt-16">
      <Section title="Reviews">
        <ReviewRows {...props} />
        {(older || page?.nextCursor) && (
          <nav aria-label="Review pages" className="mt-3 flex flex-wrap gap-2">
            {older && (
              <Link href={`${path}#reviews`} className={buttonVariants({ variant: "secondary" })}>
                Newest reviews
              </Link>
            )}
            {page?.nextCursor && (
              <Link href={`${withQuery(path, { cursor: page.nextCursor })}#reviews`} className={buttonVariants({ variant: "secondary" })}>
                Older reviews
              </Link>
            )}
          </nav>
        )}
      </Section>
    </div>
  );
}
