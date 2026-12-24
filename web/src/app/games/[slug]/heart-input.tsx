import { useRef } from "react";
import { Hearts } from "@/components/hearts";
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
      <div className="rate" data-disabled={disabled || undefined}>
        <label className="rate-hit">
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
          <span aria-hidden="true" className="rate-track" {...handlers} onMouseDown={(event) => event.preventDefault()}>
            <Hearts rating={shown} size="rate" />
          </span>
        </label>
        <output aria-hidden="true" className="rate-readout">
          <b className="display">{formatHearts(shown)}</b> of 5
        </output>
      </div>
      <div className="flex min-h-6 items-center justify-between gap-3">
        <p className="log-hint">
          {disabled ? "Hearts unlock once you have played it." : "Tap or drag the hearts"}
          {!disabled && <span className="max-md:hidden">, or use the arrow keys</span>}
          {!disabled && "."}
        </p>
        {value > 0 && !disabled && (
          <button type="button" className="rate-clear" onClick={() => change(0)}>
            Clear<span className="sr-only"> rating</span>
          </button>
        )}
      </div>
    </div>
  );
}
