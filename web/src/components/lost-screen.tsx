import type { CSSProperties, ReactNode } from "react";
import { Case } from "@/components/case";

type LostScreenProps = { mark: string; title: string; message: string; children: ReactNode };

const LEFT = ["first", "second", "third", "fourth"];

const RIGHT = ["fifth", "sixth", "seventh"];

function Spines({ slots }: { slots: string[] }) {
  return slots.map((slot) => <span key={slot} className="lost-spine" />);
}

export function LostScreen({ mark, title, message, children }: LostScreenProps) {
  return (
    <div className="lost page-frame">
      <div aria-hidden="true" className="lost-shelf">
        <Spines slots={LEFT} />
        <span className="lost-fallen">
          <Case game={{ name: mark, coverUrl: "", theme: null }} style={{ "--len": mark.length } as CSSProperties} />
        </span>
        <Spines slots={RIGHT} />
      </div>
      <h1 className="display max-w-[16ch] text-[clamp(1.75rem,9vw,2.5rem)] sm:text-6xl">{title}</h1>
      <p className="max-w-[32rem] text-lg text-mute">{message}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}
