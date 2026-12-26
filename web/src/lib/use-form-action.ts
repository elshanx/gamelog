import { useActionState, useEffect, useRef, type FormEvent } from "react";
import { readableError } from "@/lib/field-errors";
import type { FormAction } from "@/lib/form-state";

export const keepFields = (event: FormEvent<HTMLFormElement>) => event.preventDefault();

export function useFormAction(action: FormAction) {
  const [state, formAction] = useActionState(action, { error: null });
  const form = useRef<HTMLFormElement>(null);
  const keptValue = (name: string, fallback = "") => state.values?.[name] ?? fallback;

  useEffect(() => {
    if (state.saved && document.activeElement === document.body) {
      form.current?.querySelector<HTMLButtonElement>('button[type="submit"]')?.focus();
    }
    if (!state.error) return;
    const invalid = [...(form.current?.querySelectorAll<HTMLInputElement>('[aria-invalid="true"]') ?? [])];
    const target = invalid.find((field) => !field.value) ?? invalid[0];
    (target ?? form.current?.querySelector<HTMLInputElement>('input[name="password"]'))?.focus();
  }, [state]);

  return { form, state, error: readableError(state.error), formAction, keptValue };
}
