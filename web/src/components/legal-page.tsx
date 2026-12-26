import type { ReactNode } from "react";

export type LegalSection = { title: string; body: ReactNode };

type LegalPageProps = { title: string; intro: ReactNode; sections: LegalSection[] };

const UPDATED = "27 December 2026";

export function LegalPage({ title, intro, sections }: LegalPageProps) {
  return (
    <div className="page-width pb-10">
      <div className="max-w-[45rem]">
        <header className="border-b border-rule pt-5 pb-3">
          <h1 className="text-xl font-bold">{title}</h1>
          <p className="text-mute">Last updated {UPDATED}</p>
        </header>
        <p className="mt-4 max-w-[70ch] text-soft">{intro}</p>
        {sections.map(({ title: heading, body }) => (
          <section key={heading} className="pt-5">
            <h2 className="mb-2 border-b border-rule pb-1 text-[0.9375rem] font-bold">{heading}</h2>
            <div className="max-w-[70ch] space-y-2 text-soft [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-4">{body}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
