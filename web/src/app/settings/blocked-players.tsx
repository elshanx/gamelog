import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { UnblockButton } from "@/components/unblock-button";
import { getBlockedUsers } from "@/lib/moderation";
import { profilePath } from "@/lib/params";
import { SettingsRow } from "./settings-row";

export async function BlockedPlayers() {
  const users = await getBlockedUsers();
  if (users.length === 0) return null;
  return (
    <SettingsRow title="Blocked players" hint="They cannot follow you or see your logs.">
      <ul className="divide-y divide-rule">
        {users.map(({ id, username, displayName, avatarUrl }) => (
          <li key={id} className="flex items-center gap-3 py-2">
            <Avatar name={displayName} src={avatarUrl} size="m" />
            <Link href={profilePath(username)} className="title-link min-w-0 flex-1 font-semibold wrap-anywhere">
              <bdi>{displayName}</bdi>
            </Link>
            <UnblockButton username={username} name={displayName} />
          </li>
        ))}
      </ul>
    </SettingsRow>
  );
}
