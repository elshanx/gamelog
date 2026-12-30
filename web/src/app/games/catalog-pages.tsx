import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { MAX_CATALOG_PAGE } from "@/lib/games";
import { withQuery } from "@/lib/params";

const pageHref = (page: number) => withQuery("/games", { list: "all", page: page > 1 ? String(page) : undefined });

export function CatalogPages({ page, full }: { page: number; full: boolean }) {
  const style = buttonVariants({ variant: "secondary" });
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-3">
      {page > 1 && (
        <Link href={pageHref(page - 1)} className={style}>
          Previous
        </Link>
      )}
      <span className="text-mute tabular-nums">Page {page}</span>
      {full && page < MAX_CATALOG_PAGE && (
        <Link href={pageHref(page + 1)} className={style}>
          Next
        </Link>
      )}
    </nav>
  );
}
