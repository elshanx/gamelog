import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { LogStatus } from "@/lib/log";
import type { LibraryQuery } from "@/lib/social";
import { PAGE_SIZE, profileHref } from "./profile-info";

type LibraryPagerProps = { username: string; view: { tab: LogStatus } & LibraryQuery; total: number };

export function LibraryPager({ username, view, total }: LibraryPagerProps) {
  const pages = Math.ceil(total / PAGE_SIZE);
  const { page } = view;
  if (pages < 2 || page > pages) return null;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-3">
      {page > 1 && (
        <Link href={profileHref(username, { ...view, page: page - 1 })} className={buttonVariants({ variant: "secondary" })}>
          Previous
        </Link>
      )}
      <span className="text-mute tabular-nums">
        Page {page} of {pages}
      </span>
      {page < pages && (
        <Link href={profileHref(username, { ...view, page: page + 1 })} className={buttonVariants({ variant: "secondary" })}>
          Next
        </Link>
      )}
    </nav>
  );
}
