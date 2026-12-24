import { buttonClass, fieldClass } from "@/components/class-names";
import { MAX_QUERY_LENGTH } from "@/lib/validation";

type SearchFormProps = { id: string; tone: "header" | "page"; defaultValue?: string; autoFocus?: boolean };

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth={2.6}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" strokeLinecap="round" />
    </svg>
  );
}

export function SearchForm({ id, tone, defaultValue, autoFocus }: SearchFormProps) {
  const isHeader = tone === "header";
  return (
    <form action="/games" method="get" role="search" className={isHeader ? "" : "max-w-2xl"}>
      <label htmlFor={id} className="sr-only">
        {isHeader ? "Search games" : "Game title"}
      </label>
      <div className={`flex gap-2 ${isHeader ? "relative" : ""}`}>
        <input
          id={id}
          name="q"
          type="search"
          required
          maxLength={MAX_QUERY_LENGTH}
          autoFocus={autoFocus}
          enterKeyHint="search"
          defaultValue={defaultValue}
          placeholder={isHeader ? "Search games" : "Type a game title"}
          className={`${fieldClass} min-w-0 rounded-full! ${isHeader ? "bg-deep/88! pr-12 pl-4 text-sm" : "min-h-14 bg-deep/90! px-6 text-lg"}`}
        />
        <button
          type="submit"
          className={isHeader ? "absolute top-0 right-0 flex size-11 cursor-pointer items-center justify-center rounded-full" : `${buttonClass("primary")} min-h-14`}
        >
          <SearchIcon />
          <span className={isHeader ? "sr-only" : "max-sm:sr-only"}>Search</span>
        </button>
      </div>
    </form>
  );
}
