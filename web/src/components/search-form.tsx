import { buttonClass, fieldClass } from "@/components/class-names";

type SearchFormProps = { id: string; tone: "header" | "page"; defaultValue?: string };

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth={2.6}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" strokeLinecap="round" />
    </svg>
  );
}

export function SearchForm({ id, tone, defaultValue }: SearchFormProps) {
  const isHeader = tone === "header";
  return (
    <form action="/games" method="get" role="search" className="flex flex-col gap-1">
      <label htmlFor={id} className={isHeader ? "sr-only" : "font-semibold"}>
        Search games
      </label>
      <div className={`flex gap-2 ${isHeader ? "relative" : ""}`}>
        <input
          id={id}
          name="q"
          type="search"
          required
          maxLength={100}
          defaultValue={defaultValue}
          placeholder={isHeader ? "Search games" : undefined}
          className={`${fieldClass} min-w-0 ${isHeader ? "rounded-full! bg-deep/88! pr-12 pl-4 text-sm" : ""}`}
        />
        <button
          type="submit"
          className={isHeader ? "absolute top-0 right-0 flex size-11 cursor-pointer items-center justify-center rounded-full" : buttonClass("primary")}
        >
          {isHeader ? <SearchIcon /> : "Search"}
          {isHeader && <span className="sr-only">Search</span>}
        </button>
      </div>
    </form>
  );
}
