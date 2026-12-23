import Image from "next/image";

type GameCoverProps = {
  name: string;
  coverUrl: string;
  sizes: string;
  className: string;
  alt?: string;
  eager?: boolean;
};

export function GameCover({ name, coverUrl, sizes, className, alt = "", eager }: GameCoverProps) {
  const frame = `aspect-[264/374] border border-rule ${className}`;
  if (!coverUrl) {
    return (
      <span aria-hidden="true" className={`condensed flex items-center justify-center text-3xl text-ink-muted ${frame}`}>
        {name.charAt(0)}
      </span>
    );
  }
  return (
    <Image
      src={coverUrl}
      alt={alt}
      width={264}
      height={374}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      className={`object-cover ${frame}`}
    />
  );
}
