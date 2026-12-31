"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLinkItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { profilePath } from "@/lib/params";
import { useOverlay } from "@/lib/use-overlay";

type AccountMenuProps = { username: string; avatar: ReactNode; isAdmin: boolean };

export function AccountMenu({ username, avatar, isAdmin }: AccountMenuProps) {
  const { open, setOpen } = useOverlay();
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger render={<Button variant="ghost" className="min-w-11 px-1" aria-label={`Account menu for ${username}`} />}>
        {avatar}
        <span className="max-w-32 truncate max-md:hidden lg:max-w-56">{username}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLinkItem render={<Link href={profilePath(username)} />}>Profile</DropdownMenuLinkItem>
        <DropdownMenuLinkItem render={<Link href="/settings" />}>Settings</DropdownMenuLinkItem>
        {isAdmin && <DropdownMenuLinkItem render={<Link href="/admin/reports" />}>Reports</DropdownMenuLinkItem>}
        <form action={logoutAction}>
          <DropdownMenuItem nativeButton closeOnClick={false} render={<SubmitButton variant="ghost" pendingLabel="Logging out" />}>
            Log out
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
