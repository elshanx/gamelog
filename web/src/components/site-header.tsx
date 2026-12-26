import Link from "next/link";
import { Suspense } from "react";
import { AccountNav } from "@/components/account-nav";
import { LogGameLink } from "@/components/log-game-link";
import { NavLink } from "@/components/nav-link";
import { SiteSearch } from "@/components/site-search";

export function SiteHeader() {
  return (
    <header className="z-20 border-b border-rule bg-deep md:sticky md:top-0">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30 focus:rounded-field focus:bg-accent focus:px-3 focus:py-2 focus:text-deep"
      >
        Skip to content
      </a>
      <div className="page-width flex flex-wrap items-center gap-x-1 gap-y-2 py-2 md:flex-nowrap md:gap-x-4">
        <Link href="/" className="mr-1 inline-flex min-h-11 items-center text-[1.0625rem] font-extrabold pointer-fine:min-h-9">
          gamelog
        </Link>
        <nav aria-label="Main" className="flex">
          <NavLink href="/games" label="Games" />
          <NavLink href="/activity" label="Activity" />
        </nav>
        <SiteSearch className="min-w-0 grow max-md:order-1 max-md:basis-[calc(100%-9rem)] md:ml-auto md:max-w-75" />
        <div className="flex max-md:ml-auto">
          <Suspense fallback={<span className="inline-block min-h-11 w-11 pointer-fine:min-h-9" />}>
            <AccountNav />
          </Suspense>
        </div>
        <LogGameLink className="max-md:order-2" />
      </div>
    </header>
  );
}
