import { useActionState } from "react";
import type { FormAction } from "@/lib/form-state";

export function useFormAction(action: FormAction) {
  const [{ error, values }, formAction] = useActionState(action, { error: null });
  const keptValue = (name: string, fallback = "") => values?.[name] ?? fallback;
  return { error, formAction, keptValue };
}
