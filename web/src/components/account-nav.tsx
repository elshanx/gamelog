import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { logoutAction } from "@/app/actions";
import { AccountMenu } from "@/components/account-menu";
import { Avatar } from "@/components/avatar";
import { buttonClass } from "@/components/class-names";
import { SubmitButton } from "@/components/submit-button";
import { getCurrentUser, type User } from "@/lib/api";

async function headerUser(): Promise<User | null | undefined> {
  try {
    return await getCurrentUser();
  } catch (error) {
    unstable_rethrow(error);
    return undefined;
  }
}

export async function AccountNav() {
  const user = await headerUser();
  if (user === undefined) return null;
  if (!user) {
    return (
      <Link href="/login" className={buttonClass("quiet")}>
        Log in
      </Link>
    );
  }
  return (
    <AccountMenu username={user.username} avatar={<Avatar name={user.displayName} src={user.avatarUrl} size="s" className="" />}>
      <form action={logoutAction}>
        <SubmitButton variant="quiet" pendingLabel="Logging out">
          Log out
        </SubmitButton>
      </form>
    </AccountMenu>
  );
}
