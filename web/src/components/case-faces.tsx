import Image from "next/image";

type CoverArtProps = { name: string; coverUrl: string; sizes: string; alt?: string; eager?: boolean };

export function CoverArt({ name, coverUrl, sizes, alt = "", eager }: CoverArtProps) {
  if (!coverUrl) {
    return (
      <span aria-hidden="true" className="case-noart display">
        <span>{name}</span>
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
      fetchPriority={eager ? "high" : "auto"}
      draggable={false}
    />
  );
}
