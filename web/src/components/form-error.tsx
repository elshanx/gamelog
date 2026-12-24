export function FormError({ message, id }: { message: string | null; id?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="rounded-field bg-danger/12 px-3 py-2 font-semibold text-danger first-letter:uppercase">
      {message}
    </p>
  );
}
