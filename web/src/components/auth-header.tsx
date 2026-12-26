import type { ReactNode } from "react";

export function AuthHeader({ title, intro, cover }: { title: string; intro: string; cover?: ReactNode }) {
  return (
    <header className="flex items-center gap-3 border-b border-rule pb-3">
      {cover}
      <div className="min-w-0">
        <h1 className="text-xl font-bold">{title}</h1>
        <p className="wrap-anywhere text-mute">{intro}</p>
      </div>
    </header>
  );
}
