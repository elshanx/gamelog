import type { ReactNode } from "react";

type LostScreenProps = { mark?: string; title: string; message: string; children: ReactNode };

export function LostScreen({ mark, title, message, children }: LostScreenProps) {
  return (
    <div className="page-frame">
      <div className="flex items-baseline justify-between gap-3 border-b border-rule pb-2">
        <h1 className="text-xl font-bold">{title}</h1>
        {mark && (
          <p aria-hidden="true" className="text-mute tabular-nums slashed-zero">
            {mark}
          </p>
        )}
      </div>
      <p className="mt-3 max-w-[60ch] text-mute">{message}</p>
      <div className="mt-4 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
