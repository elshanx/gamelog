import Image from "next/image";
import { initials } from "@/lib/format";

const SIZES = { s: "size-6.5 text-[0.625rem]", m: "size-11 text-sm", l: "size-13 text-base", xl: "size-18 text-2xl sm:size-23 sm:text-3xl" };

type AvatarProps = { name: string; src: string; size: keyof typeof SIZES; className?: string };

export function Avatar({ name, src, size, className = "ring-2" }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`display relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-panel text-ink ring-[var(--ring,var(--accent))] ${SIZES[size]} ${className}`}
    >
      {src ? <Image src={src} alt="" fill unoptimized className="object-cover" /> : initials(name)}
    </span>
  );
}
