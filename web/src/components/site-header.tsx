import Link from "next/link";
import { Suspense } from "react";
import { AccountNav } from "@/components/account-nav";
import { NavLink } from "@/components/nav-link";
import { OnPath } from "@/components/on-path";
import { SearchForm } from "@/components/search-form";

export function SiteHeader() {
  return (
    <header data-tone="blue" className="bg-blue text-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-20 focus:bg-paper focus:px-3 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <div className="page-width flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
        <Link href="/" className="condensed text-3xl">
          gamelog
        </Link>
        <OnPath
          path="/games"
          match={null}
          other={
            <div className="min-w-0 flex-1 md:max-w-xs">
              <SearchForm id="header-q" tone="header" />
            </div>
          }
        />
        <nav aria-label="Main" className="-mx-2 flex w-full flex-wrap items-center md:ml-auto md:w-auto">
          <NavLink href="/games" label="Games" />
          <Suspense fallback={null}>
            <AccountNav />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
