export const SPINE_TONES = ["bright", "mid", "dark"] as const;

export type SpineTone = (typeof SPINE_TONES)[number];

export function seed(text: string): number {
  return [...text].reduce((hash, char) => (hash * 31 + (char.codePointAt(0) ?? 0)) % 9973, 7);
}

export function spineTone(name: string): SpineTone {
  return SPINE_TONES[seed(name) % SPINE_TONES.length];
}

export function spineSize(name: string): Record<"--case-d" | "--spine-drop", string> {
  const roll = seed(name);
  return { "--case-d": `${2.75 + (roll % 4) * 0.25}rem`, "--spine-drop": `${(Math.floor(roll / 4) % 4) * 0.5}rem` };
}

export function pileTilt(name: string): Record<"--w" | "--x" | "--r", string> {
  const roll = seed(name);
  return { "--w": `${14 + (roll % 5) * 0.75}rem`, "--x": `${(Math.floor(roll / 5) % 9) * 4 - 16}px`, "--r": `${(Math.floor(roll / 45) % 7) * 0.4 - 1.2}deg` };
}
