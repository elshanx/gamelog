import Link from "next/link";
import { LostScreen } from "@/components/lost-screen";
import { Button, buttonVariants } from "@/components/ui/button";

export function ErrorScreen({ retry }: { retry: () => void }) {
  return (
    <>
      <title>Something went wrong · gamelog</title>
      <LostScreen title="Something went wrong" message="This screen could not load. Try again in a moment.">
        <Button onClick={retry}>
          Try again
        </Button>
        <Link href="/" onClick={retry} className={buttonVariants({ variant: "secondary" })}>
          Go home
        </Link>
      </LostScreen>
    </>
  );
}
