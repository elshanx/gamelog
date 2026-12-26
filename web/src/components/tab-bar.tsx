import Link from "next/link";

export type Tab = { href: string; label: string; current: boolean; count?: number };

export function TabBar({ label, tabs }: { label: string; tabs: Tab[] }) {
  return (
    <nav aria-label={label} className="flex gap-5 overflow-x-auto overflow-y-hidden border-b border-rule">
      {tabs.map(({ href, label: text, current, count }) => (
        <Link
          key={text}
          href={href}
          aria-current={current ? "page" : undefined}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 border-transparent text-mute hover:text-ink aria-[current=page]:border-accent aria-[current=page]:font-semibold aria-[current=page]:text-ink"
        >
          {text}
          {count !== undefined && <span className="text-xs font-normal tabular-nums">{count}</span>}
        </Link>
      ))}
    </nav>
  );
}
