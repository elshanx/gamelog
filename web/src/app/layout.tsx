import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountNav } from "@/components/account-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "gamelog",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <header>
          <nav aria-label="Main" className="flex items-center gap-4 p-6">
            <Link href="/">gamelog</Link>
            <Link href="/games">Games</Link>
            <Suspense fallback={null}>
              <AccountNav />
            </Suspense>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
