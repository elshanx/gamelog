import type { ReactNode } from "react";

type LostScreenProps = { mark: string; title: string; message: string; children: ReactNode };

export function LostScreen({ mark, title, message, children }: LostScreenProps) {
  return (
    <div className="page-frame grid justify-items-center gap-2 pt-20! text-center">
      <p aria-hidden="true" className="text-mute tabular-nums">
        {mark}
      </p>
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="max-w-[32rem] text-mute">{message}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">{children}</div>
    </div>
  );
}
