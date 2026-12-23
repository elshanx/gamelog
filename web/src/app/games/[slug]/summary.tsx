const LONG_SUMMARY = 420;

export function Summary({ text }: { text: string }) {
  const isLong = text.length > LONG_SUMMARY;
  return (
    <div className="group max-w-[70ch]">
      <p className={`whitespace-pre-line ${isLong ? "line-clamp-6 group-has-[details[open]]:line-clamp-none" : ""}`}>
        {text}
      </p>
      {isLong && (
        <details className="group/more">
          <summary className="link inline-flex min-h-11 cursor-pointer items-center">
            <span className="group-open/more:hidden">Show full summary</span>
            <span className="hidden group-open/more:inline">Show less</span>
          </summary>
        </details>
      )}
    </div>
  );
}
