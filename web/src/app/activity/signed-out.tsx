import Link from "next/link";
import { buttonClass } from "@/components/class-names";
import { authHref } from "@/lib/return-path";

export function SignedOut() {
  return (
    <div className="space-y-3 py-4">
      <p className="text-mute">Log in to see what the people you follow are playing.</p>
      <div className="flex flex-wrap gap-3">
        <Link href={authHref("/login", "/activity")} className={buttonClass("primary")}>
          Log in
        </Link>
        <Link href={authHref("/signup", "/activity")} className={buttonClass("secondary")}>
          Sign up
        </Link>
      </div>
    </div>
  );
}
