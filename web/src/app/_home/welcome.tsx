import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { HeartIcon } from "@/components/heart-icon";
import { Hearts } from "@/components/hearts";
import { EmptyDock } from "./lane-empty";

export function Welcome() {
  return (
    <section className="stage welcome" aria-label="Welcome">
      <div aria-hidden="true" className="backdrop">
        <HeartIcon className="plain-heart" />
      </div>
      <div className="hero gutter">
        <span aria-hidden="true">
          <Hearts rating={9} size="xl" />
        </span>
        <h1 className="display max-w-[13ch] text-[2.75rem] sm:text-7xl lg:text-[5.75rem]">Your friends’ game diary.</h1>
        <p className="max-w-[32rem] text-lg text-mute sm:text-xl">
          Log what you play, give it up to five hearts, and see what the people you follow are playing.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/login" className={`${buttonClass("primary")} min-h-13 px-8 text-[1.0625rem]`}>
            Log in
          </Link>
          <Link href="/signup" className={`${buttonClass("secondary")} min-h-13 px-8 text-[1.0625rem]`}>
            Sign up
          </Link>
        </div>
      </div>
      <EmptyDock />
    </section>
  );
}
