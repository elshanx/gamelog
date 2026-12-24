export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-field bg-danger/12 px-3 py-2 font-semibold text-danger first-letter:uppercase">
      {message}
    </p>
  );
}
