"use client";

import { ErrorScreen } from "@/components/error-screen";
import "./globals.css";

export default function GlobalError({ retry }: { error: Error; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <main>
          <ErrorScreen retry={() => retry()} />
        </main>
      </body>
    </html>
  );
}
