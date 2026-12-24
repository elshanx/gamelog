export const HEART = "M12 21.4 2.7 12.1a6.3 6.3 0 0 1 8.9-8.9l.4.4.4-.4a6.3 6.3 0 0 1 8.9 8.9z";

export function HeartIcon({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 23" className={`overflow-visible ${className}`}>
      <path d={HEART} strokeWidth={2.2} />
    </svg>
  );
}
