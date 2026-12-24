import Link from "next/link";
import { Suspense } from "react";
import { AccountNav } from "@/components/account-nav";
import { HeartIcon } from "@/components/heart-icon";

export function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-30 focus:rounded-field focus:bg-accent focus:px-3 focus:py-2 focus:text-deep"
      >
        Skip to content
      </a>
      <div className="gutter flex flex-wrap items-center gap-x-1 pt-2 md:h-21 md:flex-nowrap md:gap-x-3 md:pt-0 lg:gap-x-6">
        <Link href="/" className="display inline-flex min-h-11 items-center text-lg tracking-tight min-[24rem]:text-[1.375rem] md:text-2xl [font-stretch:140%]">
          gamelog
          <HeartIcon className="-mt-3.5 ml-0.5 w-3 fill-accent stroke-accent" />
        </Link>
        <Suspense fallback={null}>
          <AccountNav />
        </Suspense>
      </div>
    </header>
  );
}
