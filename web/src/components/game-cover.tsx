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
  const frame = `aspect-[3/4] rounded-cover bg-panel ${className}`;
  if (!coverUrl) {
    return (
      <span aria-hidden="true" className={`flex items-center justify-center text-2xl font-bold text-mute ${frame}`}>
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
