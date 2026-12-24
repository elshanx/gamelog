export function gridStep(key: string, index: number, columns: number, count: number): number | null {
  const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns, Home: -index, End: count - 1 - index };
  const step = steps[key];
  if (step === undefined) return null;
  const target = index + step;
  const shortLastRow = key === "ArrowDown" && target >= count && Math.floor(index / columns) < Math.floor((count - 1) / columns);
  if (shortLastRow) return count - 1;
  return target >= 0 && target < count && target !== index ? target : null;
}
