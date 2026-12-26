import Link from "next/link";

export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className="mr-1 inline-flex min-h-11 items-center text-[1.0625rem] font-extrabold pointer-fine:min-h-9">
      gamelog
    </Link>
  );
}
