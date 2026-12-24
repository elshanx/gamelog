import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { EmptyLedge } from "@/components/empty-ledge";

export function ShelfEmpty({ name, own }: { name: string; own: boolean }) {
  return (
    <div className="gutter">
      <EmptyLedge />
      <h2 className="display mt-8 text-3xl wrap-anywhere sm:text-4xl">{own ? "Your shelf is empty" : "An empty shelf, for now"}</h2>
      <p className="mt-3 max-w-[34rem] text-lg wrap-anywhere text-mute">
        {own
          ? "Log a game as played, playing or backlog and its case takes a place here."
          : `${name} has not logged a game yet.`}
      </p>
      {own && (
        <Link href="/games" className={`${buttonClass("primary")} mt-5 min-h-13`}>
          Find a game
        </Link>
      )}
    </div>
  );
}
