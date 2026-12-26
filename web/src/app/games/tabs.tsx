import Link from "next/link";
import { BROWSE, type BrowseTab } from "./browse";

export function Tabs({ current }: { current: BrowseTab | null }) {
  return (
    <nav aria-label="Browse" className="mt-3 flex gap-5 border-b border-rule">
      {Object.entries(BROWSE).map(([tab, { label, href }]) => (
        <Link
          key={tab}
          href={href}
          aria-current={tab === current ? "page" : undefined}
          className="inline-flex min-h-11 items-center border-b-2 border-transparent text-mute hover:text-ink aria-[current=page]:border-accent aria-[current=page]:font-semibold aria-[current=page]:text-ink"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
