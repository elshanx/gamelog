import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { getCurrentUser } from "@/lib/api";

export async function AccountNav() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <>
        <Link href="/login">Log in</Link>
        <Link href="/signup">Sign up</Link>
      </>
    );
  }
  return (
    <>
      <Link href="/">Feed</Link>
      <Link href={`/u/${encodeURIComponent(user.username)}`}>Profile</Link>
      <Link href="/settings">Settings</Link>
      <form action={logoutAction}>
        <button type="submit">Log out</button>
      </form>
    </>
  );
}
