import Link from "next/link";

const PAGES = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

const ITEM = "link inline-flex min-h-11 items-center pointer-fine:min-h-0";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-rule">
      <div className="page-width flex flex-wrap items-center justify-between gap-x-4 py-2 text-xs text-mute pointer-fine:py-4">
        <p>
          Game data from{" "}
          <a href="https://www.igdb.com" rel="noreferrer" target="_blank" className={ITEM}>
            IGDB.com
          </a>
        </p>
        <nav aria-label="Legal" className="flex gap-4">
          {PAGES.map(({ href, label }) => (
            <Link key={href} href={href} className={ITEM}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
