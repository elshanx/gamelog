import { formatDate } from "@/lib/format";

export function DateText({ value }: { value: string }) {
  return (
    <time dateTime={value} className="whitespace-nowrap tabular-nums">
      {formatDate(value)}
    </time>
  );
}
