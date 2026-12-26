import Link from "next/link";

export type Tab = { href: string; label: string; current: boolean; count?: number };

export function TabBar({ label, tabs }: { label: string; tabs: Tab[] }) {
  return (
    <div className="border-b border-rule">
      <nav aria-label={label} className="-mx-2 flex gap-1 overflow-x-auto overflow-y-hidden">
        {tabs.map(({ href, label: text, current, count }) => (
          <Link
            key={text}
            href={href}
            aria-current={current ? "page" : undefined}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 border-transparent px-2 text-mute -outline-offset-2 hover:text-ink aria-[current=page]:border-primary aria-[current=page]:font-semibold aria-[current=page]:text-ink"
          >
            {text}
            {count !== undefined && <span className="text-xs font-normal tabular-nums">{count}</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
}
