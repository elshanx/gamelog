import { ToneIcon } from "@/components/tone-icon";
import { Alert } from "@/components/ui/alert";

export function FormError({ message, id }: { message: string | null; id?: string }) {
  if (!message) return null;
  return (
    <Alert id={id}>
      <ToneIcon tone="danger" />
      <span className="min-w-0 first-letter:uppercase">{message}</span>
    </Alert>
  );
}
