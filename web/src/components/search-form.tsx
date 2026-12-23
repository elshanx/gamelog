import { buttonClass, fieldClass } from "@/components/class-names";

type SearchFormProps = { id: string; tone: "header" | "page"; defaultValue?: string };

export function SearchForm({ id, tone, defaultValue }: SearchFormProps) {
  const isHeader = tone === "header";
  return (
    <form action="/games" method="get" role="search" className="flex flex-col gap-1">
      <label htmlFor={id} className={isHeader ? "sr-only" : "font-semibold"}>
        Search games
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          name="q"
          type="search"
          required
          maxLength={100}
          defaultValue={defaultValue}
          placeholder={isHeader ? "Game title" : undefined}
          className={`${fieldClass} min-w-0`}
        />
        <button type="submit" className={buttonClass(isHeader ? "inverse" : "primary")}>
          Search
        </button>
      </div>
    </form>
  );
}
