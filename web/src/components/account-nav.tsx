import { logoutAction } from "@/app/actions";
import { NavLink } from "@/components/nav-link";
import { SubmitButton } from "@/components/submit-button";
import { getCurrentUser } from "@/lib/api";

export async function AccountNav() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <>
        <NavLink href="/login" label="Log in" />
        <NavLink href="/signup" label="Sign up" />
      </>
    );
  }
  return (
    <>
      <NavLink href="/" label="Feed" />
      <NavLink href={`/u/${encodeURIComponent(user.username)}`} label="Profile" />
      <NavLink href="/settings" label="Settings" />
      <form action={logoutAction}>
        <SubmitButton variant="nav" pendingLabel="Logging out">
          Log out
        </SubmitButton>
      </form>
    </>
  );
}
