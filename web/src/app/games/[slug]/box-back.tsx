import Image from "next/image";
import type { Game } from "@/lib/games";
import type { Log } from "@/lib/social";
import { barcodeBars, releaseYear } from "./game-info";

function Barcode({ slug }: { slug: string }) {
  const bars = barcodeBars(slug);
  const last = bars[bars.length - 1];
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${last.x + last.width} 22`} preserveAspectRatio="none" className="box-barcode">
      {bars.map(({ x, width }) => (
        <rect key={x} x={x} width={width} height={22} />
      ))}
    </svg>
  );
}

export function BoxBack({ game, quotes }: { game: Game; quotes: Log[] }) {
  return (
    <div className="box-back">
      {game.artworkUrl && <Image src={game.artworkUrl} alt="" width={480} height={270} sizes="17rem" className="box-shot" />}
      {quotes.length === 0 && <p className="text-mute">Nobody has written on this box yet.</p>}
      {quotes.map(({ id, review, user }) => (
        <blockquote key={id}>
          <p className="line-clamp-3 wrap-anywhere">“{review}”</p>
          <footer className="truncate">{user.displayName}</footer>
        </blockquote>
      ))}
      <div className="box-foot">
        <span className="min-w-0">
          {game.developer}
          <br />
          {releaseYear(game.releaseDate)}
        </span>
        <Barcode slug={game.slug} />
      </div>
    </div>
  );
}
