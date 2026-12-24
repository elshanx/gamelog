const PATHS = {
  back: "M15 5l-7 7 7 7",
  turn: "M4.5 12a7.5 7.5 0 1 0 2.4-5.5M6.5 3v4h4",
  save: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6",
  check: "M4.5 12.5l5 5 10-11",
};

export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[1.15em] shrink-0 fill-none stroke-current" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}
