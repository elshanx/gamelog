const ALIASES: Record<string, string> = { displayName: "display ?name", currentPassword: "current password", newPassword: "new password" };

export function namedFields(message: string | null, names: string[]): string[] {
  if (!message) return [];
  return names.filter((name) => new RegExp(`\\b${ALIASES[name] ?? name}\\b`, "i").test(message));
}

export function readableError(message: string | null): string | null {
  if (!message) return message;
  return message
    .replace(/^displayName\b/, "Display name")
    .replace(/\b(\d+)s\b/, (_, seconds) => `${seconds} ${seconds === "1" ? "second" : "seconds"}`)
    .replace(/^./, (first) => first.toUpperCase());
}
