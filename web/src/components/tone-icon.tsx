const PATHS = {
  success: "m2.5 8.5 3.5 3.5 7.5-8",
  warning: "M8 2 1.5 13.5h13zM8 6.5v3M8 11.5v.1",
  danger: "M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM8 4.5v4M8 11v.1",
};

export function ToneIcon({ tone }: { tone: keyof typeof PATHS }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="mr-1.5 inline size-3.5 shrink-0 align-[-0.125em]"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[tone]} />
    </svg>
  );
}
