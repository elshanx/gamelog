"use client";

import { ErrorScreen } from "@/components/error-screen";
import { Wordmark } from "@/components/wordmark";
import "./globals.css";

export default function GlobalError({ retry }: { error: Error; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-rule">
          <div className="page-width py-2">
            <Wordmark onClick={() => retry()} />
          </div>
        </header>
        <main>
          <ErrorScreen retry={() => retry()} />
        </main>
      </body>
    </html>
  );
}
