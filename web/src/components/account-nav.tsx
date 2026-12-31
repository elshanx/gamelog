import Link from "next/link";
import { AccountMenu } from "@/components/account-menu";
import { Avatar } from "@/components/avatar";
import { buttonVariants } from "@/components/ui/button";
import { lookUpUser } from "@/lib/api";

export async function AccountNav() {
  const user = await lookUpUser();
  if (user === undefined) return null;
  if (!user) {
    return (
      <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
        Log in
      </Link>
    );
  }
  return <AccountMenu username={user.username} isAdmin={user.isAdmin} avatar={<Avatar name={user.displayName} src={user.avatarUrl} size="s" />} />;
}
