const SPINES = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];

export function EmptyLedge() {
  return (
    <div aria-hidden="true" className="ledge empty-ledge">
      {SPINES.map((spine) => (
        <span key={spine} />
      ))}
    </div>
  );
}
