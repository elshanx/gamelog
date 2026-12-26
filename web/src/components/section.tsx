import Link from "next/link";
import type { ReactNode } from "react";

type SectionProps = { title: string; href?: string; linkLabel?: string; children: ReactNode };

export function Section({ title, href, linkLabel = "See all", children }: SectionProps) {
  return (
    <section aria-label={title} className="min-w-0 pt-5">
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-rule">
        <h2 className="text-[0.9375rem] font-bold wrap-anywhere">{title}</h2>
        {href && (
          <Link href={href} className="inline-flex min-h-11 shrink-0 items-center text-mute hover:text-ink pointer-fine:min-h-8">
            {linkLabel}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
