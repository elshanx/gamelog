import { useRef } from "react";
import { Hearts } from "@/components/hearts";
import { Button } from "@/components/ui/button";
import { formatHearts, MAX_RATING } from "@/lib/log";
import { useRatingPointer } from "./use-rating-pointer";

type HeartInputProps = { value: number; disabled: boolean; onChange: (rating: number) => void };

export function HeartInput({ value, disabled, onChange }: HeartInputProps) {
  const input = useRef<HTMLInputElement>(null);
  const change = (rating: number) => {
    input.current?.focus({ preventScroll: true });
    onChange(rating);
  };
  const { preview, handlers } = useRatingPointer(change);
  const shown = disabled ? 0 : (preview ?? value);
  return (
    <div>
      <div className={disabled ? "pointer-events-none opacity-35" : undefined}>
        <label className="mx-auto block w-fit rounded-md has-focus-visible:outline-2 has-focus-visible:outline-primary">
          <input
            ref={input}
            type="range"
            min={0}
            max={MAX_RATING}
            step={1}
            value={disabled ? 0 : value}
            disabled={disabled}
            aria-label="Your rating in hearts"
            aria-valuetext={value && !disabled ? `${formatHearts(value)} of 5 hearts` : "No rating"}
            onChange={(event) => onChange(Number(event.target.value))}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className="block cursor-pointer touch-pan-y touch-pinch-zoom py-1.5 select-none"
            {...handlers}
            onMouseDown={(event) => event.preventDefault()}
          >
            <Hearts rating={shown} size="rate" />
          </span>
        </label>
      </div>
      <div className="flex min-h-7 items-center justify-between gap-3 text-xs text-mute">
        <output aria-hidden="true">
          {disabled ? "Rating unlocks once you have played it." : shown ? `${formatHearts(shown)} of 5` : "No rating"}
        </output>
        {value > 0 && !disabled && (
          <Button variant="ghost" size="text" className="-mr-2 px-2 text-xs text-inherit hover:text-foreground" onClick={() => change(0)}>
            Clear rating
          </Button>
        )}
      </div>
    </div>
  );
}
