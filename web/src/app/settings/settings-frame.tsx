import type { ReactNode } from "react";

export function SettingsFrame({ children }: { children: ReactNode }) {
  return (
    <>
      <h1 className="mb-6 text-xl font-bold">Settings</h1>
      {children}
    </>
  );
}
