import Image from "next/image";

export function Banner({ src }: { src: string }) {
  return (
    <div className="-mx-4 h-32 overflow-hidden [mask-image:linear-gradient(#000_45%,transparent)] sm:-mx-6 md:h-55">
      <Image
        src={src}
        alt=""
        width={1920}
        height={1080}
        sizes="(max-width: 75rem) 100vw, 75rem"
        loading="eager"
        fetchPriority="high"
        className="size-full object-cover opacity-55"
      />
    </div>
  );
}
