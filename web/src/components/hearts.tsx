import { HEART } from "@/components/heart-icon";
import { formatHearts, heartFills } from "@/lib/log";

const SIZES = { s: "text-sm", m: "text-lg", l: "text-[1.1875rem] sm:text-2xl", xl: "text-3xl", rate: "text-[clamp(2rem,9.5vw,3.5rem)]" };

const HALF_HEART = "M12 21.4 2.7 12.1a6.3 6.3 0 0 1 8.9-8.9l.4.4z";

const SHELL = "fill-deep/60 stroke-[color-mix(in_oklab,var(--heart,var(--accent))_72%,var(--deep))]";

const BLOOD = "fill-[var(--heart,var(--accent))] stroke-[var(--heart,var(--accent))]";

const STEP = 27.84;

export function Hearts({ rating, size }: { rating: number; size: keyof typeof SIZES }) {
  return (
    <svg
      role="img"
      aria-label={`${formatHearts(rating)} of 5 hearts`}
      viewBox="0 0 135.36 23"
      strokeWidth={2.2}
      className={`inline-block h-[0.96em] w-[5.64em] overflow-visible align-middle ${SIZES[size]}`}
    >
      {heartFills(rating).map((fill, position) => {
        const shift = `translate(${position * STEP})`;
        return (
          <g key={shift} transform={shift}>
            <path d={HEART} className={fill === 1 ? BLOOD : SHELL} />
            {fill === 0.5 && <path d={HALF_HEART} className={BLOOD} />}
          </g>
        );
      })}
    </svg>
  );
}
