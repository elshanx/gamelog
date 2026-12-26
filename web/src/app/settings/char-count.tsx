import { ToneIcon } from "@/components/tone-icon";
import { charCount } from "@/lib/validation";

export function CharCount({ value, max }: { value: string; max: number }) {
  const count = charCount(value.trim());
  if (count > max) {
    return (
      <span role="status" className="font-semibold text-danger tabular-nums">
        <ToneIcon tone="danger" />
        {count - max} over the limit of {max}
      </span>
    );
  }
  return (
    <span className="tabular-nums">
      {count} of {max} characters
    </span>
  );
}
