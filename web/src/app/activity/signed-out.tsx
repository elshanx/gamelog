import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { authHref } from "@/lib/return-path";

export function SignedOut() {
  return (
    <div className="space-y-3 py-4">
      <p className="text-mute">Log in to see what the people you follow are playing.</p>
      <div className="flex flex-wrap gap-3">
        <Link href={authHref("/login", "/activity")} className={buttonVariants()}>
          Log in
        </Link>
        <Link href={authHref("/signup", "/activity")} className={buttonVariants({ variant: "secondary" })}>
          Sign up
        </Link>
      </div>
    </div>
  );
}
