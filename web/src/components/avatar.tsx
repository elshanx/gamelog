import { cn } from "cn";
import { Avatar as AvatarRoot, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/format";

const SIZES = { s: "size-6.5 text-[0.625rem]", m: "size-11 text-sm", l: "size-13 text-base", xl: "size-18 text-2xl" };

type AvatarProps = { name: string; src: string; size: keyof typeof SIZES; className?: string };

export function Avatar({ name, src, size, className }: AvatarProps) {
  return (
    <AvatarRoot aria-hidden="true" className={cn("font-bold ring-[var(--ring,var(--primary))]", SIZES[size], className)}>
      <AvatarFallback>{initials(name)}</AvatarFallback>
      {src && <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${JSON.stringify(src)})` }} />}
    </AvatarRoot>
  );
}
