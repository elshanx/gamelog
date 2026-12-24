import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { Avatar } from "@/components/avatar";
import { buttonClass } from "@/components/class-names";
import { NavLink } from "@/components/nav-link";
import { OnPath } from "@/components/on-path";
import { SearchForm } from "@/components/search-form";
import { SubmitButton } from "@/components/submit-button";
import { getCurrentUser } from "@/lib/api";

const MAIN_NAV = "order-last -mx-3 flex w-[calc(100%+1.5rem)] items-center gap-1 md:order-none md:mx-0 md:w-auto";

export async function AccountNav() {
  const user = await getCurrentUser();
  return (
    <>
      <nav aria-label="Main" className={MAIN_NAV}>
        <NavLink href="/" label="Diary" />
        <span className="md:hidden">
          <NavLink href="/games" label="Search" />
        </span>
        {user && <NavLink href={`/u/${encodeURIComponent(user.username)}`} label="Your shelf" />}
      </nav>
      <div className="ml-auto flex items-center gap-1 md:gap-2">
        <OnPath
          path="/games"
          match={null}
          other={
            <div className="hidden w-44 md:block lg:w-72">
              <SearchForm id="header-q" tone="header" />
            </div>
          }
        />
        {user ? (
          <>
            <Link href="/settings" className="flex size-11 items-center justify-center rounded-full">
              <Avatar name={user.displayName} src={user.avatarUrl} size="m" />
              <span className="sr-only">Settings for {user.displayName}</span>
            </Link>
            <form action={logoutAction}>
              <SubmitButton variant="quiet" pendingLabel="Logging out">
                Log out
              </SubmitButton>
            </form>
          </>
        ) : (
          <>
            <Link href="/login" className={buttonClass("quiet")}>
              Log in
            </Link>
            <Link href="/signup" className={buttonClass("primary")}>
              Sign up
            </Link>
          </>
        )}
      </div>
    </>
  );
}
