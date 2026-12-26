import { OWNER } from "@/lib/owner";

export function OwnerValue({ name }: { name: keyof typeof OWNER }) {
  const value = OWNER[name];
  if (!value) return <mark className="rounded-field bg-danger/12 px-1 font-semibold text-danger wrap-anywhere">[{name} not set]</mark>;
  if (name !== "CONTACT_EMAIL") return value;
  return (
    <a href={`mailto:${value}`} className="link wrap-anywhere">
      {value}
    </a>
  );
}
