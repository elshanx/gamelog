import { ToneIcon } from "@/components/tone-icon";
export function FormError({ message, id }: { message: string | null; id?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="flex items-baseline rounded-field bg-danger/12 px-3 py-2 font-semibold text-danger">
      <ToneIcon tone="danger" />
      <span className="min-w-0 first-letter:uppercase">{message}</span>
    </p>
  );
}
