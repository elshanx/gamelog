"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/class-names";
import { usePopover } from "@/components/use-popover";
import { profilePath } from "@/lib/params";

type AccountMenuProps = { username: string; avatar: ReactNode; children: ReactNode };

const ITEM = `${buttonClass("quiet")} w-full justify-start!`;

export function AccountMenu({ username, avatar, children }: AccountMenuProps) {
  const { trigger, menu } = usePopover();
  const close = () => menu.ref.current?.hidePopover();
  return (
    <>
      <button {...trigger} aria-label={`Account menu for ${username}`} className={`${buttonClass("quiet")} min-w-11 px-1!`}>
        {avatar}
        <span className="max-w-32 truncate max-md:hidden lg:max-w-56">{username}</span>
      </button>
      <div {...menu}>
        <Link href={profilePath(username)} onClick={close} className={ITEM}>
          Profile
        </Link>
        <Link href="/settings" onClick={close} className={ITEM}>
          Settings
        </Link>
        {children}
      </div>
    </>
  );
}
