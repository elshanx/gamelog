import type { ReactNode } from "react";

type SettingsGridProps = { profile: ReactNode; preview: ReactNode; favourites: ReactNode; account?: ReactNode };

export function SettingsGrid({ profile, preview, favourites, account }: SettingsGridProps) {
  return (
    <>
      <h1 className="text-xl font-bold">Settings</h1>
      <div className="grid grid-cols-1 items-start md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] md:gap-x-8">
        <div className="min-w-0">{profile}</div>
        <div className="min-w-0 md:row-span-3">{preview}</div>
        <div className="min-w-0">{favourites}</div>
        <div className="min-w-0">{account}</div>
      </div>
    </>
  );
}
