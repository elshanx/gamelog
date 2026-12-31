import type { ReactNode } from "react";

type SettingsRowProps = { title: string; hint?: string; children: ReactNode };

export function SettingsRow({ title, hint, children }: SettingsRowProps) {
  return (
    <section aria-label={title} className="grid gap-x-10 gap-y-4 border-t border-rule py-7 md:grid-cols-[15rem_minmax(0,1fr)]">
      <div>
        <h2 className="text-[0.9375rem] font-bold">{title}</h2>
        {hint && <p className="mt-1 max-w-[40ch] text-mute">{hint}</p>}
      </div>
      <div className="max-w-lg min-w-0">{children}</div>
    </section>
  );
}
