export const SPINE_TONES = ["bright", "mid", "dark"] as const;

export type SpineTone = (typeof SPINE_TONES)[number];

export function seed(text: string): number {
  return [...text].reduce((hash, char) => (hash * 31 + (char.codePointAt(0) ?? 0)) % 9973, 7);
}

export function spineTone(name: string): SpineTone {
  return SPINE_TONES[seed(name) % SPINE_TONES.length];
}
