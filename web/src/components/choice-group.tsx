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
      <div className={`grid pt-0.5 pl-0.5 ${columns}`}>
        {choices.map(({ value, label, top, wide }) => (
          <label key={value} className={`relative -mt-0.5 -ml-0.5 cursor-pointer ${wide ? "col-span-2" : ""}`}>
            <input type="radio" name={name} value={value} defaultChecked={value === defaultValue} className="peer sr-only" />
            <span
              className={`flex min-h-11 items-center justify-center border-2 border-ink font-semibold tabular-nums transition-colors duration-200 ease-out peer-not-checked:hover:bg-tint peer-checked:text-white peer-focus-visible:relative peer-focus-visible:z-10 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue motion-reduce:transition-none ${
                top ? "peer-checked:bg-red" : "peer-checked:bg-blue"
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
