import Link from "next/link";

export type Tab = { href: string; label: string; current?: boolean; count?: number };

export function TabLinks({ label, tabs }: { label: string; tabs: Tab[] }) {
  return (
    <nav aria-label={label} className="tab-tray flex flex-wrap gap-1">
      {tabs.map(({ href, label: text, current, count }) => (
        <Link key={text} href={href} scroll={false} aria-current={current ? "page" : undefined} className="tab">
          {text}
          {count !== undefined && <span className="font-normal tabular-nums opacity-80">{count}</span>}
        </Link>
      ))}
    </nav>
  );
}
