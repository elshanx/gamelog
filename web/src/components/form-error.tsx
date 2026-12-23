export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="border-y border-red py-2 font-semibold text-red first-letter:uppercase">
      {message}
    </p>
  );
}
