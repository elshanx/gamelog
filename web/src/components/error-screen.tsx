import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { LostScreen } from "@/components/lost-screen";

export function ErrorScreen({ retry }: { retry: () => void }) {
  return (
    <>
      <title>Something went wrong · gamelog</title>
      <LostScreen mark="!" title="Something went wrong" message="This screen could not load. Try again in a moment.">
        <button type="button" onClick={retry} className={`${buttonClass("primary")} min-h-13`}>
          Try again
        </button>
        <Link href="/" onClick={retry} className={`${buttonClass("secondary")} min-h-13`}>
          Go home
        </Link>
      </LostScreen>
    </>
  );
}
