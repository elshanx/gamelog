import type { ReactNode } from "react";

export type Choice = { value: string; label: ReactNode; top?: boolean; wide?: boolean };

type ChoiceGroupProps = {
  legend: string;
  name: string;
  choices: Choice[];
  defaultValue: string;
  columns: string;
};

export function ChoiceGroup({ legend, name, choices, defaultValue, columns }: ChoiceGroupProps) {
  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{legend}</legend>
      <div className={`grid gap-2 ${columns}`}>
        {choices.map(({ value, label, top, wide }) => (
          <label key={value} className={`relative cursor-pointer ${wide ? "col-span-2" : ""}`}>
            <input type="radio" name={name} value={value} defaultChecked={value === defaultValue} className="peer sr-only" />
            <span
              className={`flex min-h-11 items-center justify-center rounded-field bg-tint font-bold tabular-nums transition-transform duration-150 ease-snap peer-not-checked:hover:bg-rule peer-checked:text-deep peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink active:scale-97 ${
                top ? "peer-checked:bg-soft" : "peer-checked:bg-accent"
              }`}
            >
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
