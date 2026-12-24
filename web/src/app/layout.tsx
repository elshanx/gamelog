import type { Metadata, Viewport } from "next";
import { GamepadBack } from "@/components/gamepad-back";
import { SiteHeader } from "@/components/site-header";
import { DEFAULT_THEME } from "@/lib/theme";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "gamelog", template: "%s · gamelog" },
};

export const viewport: Viewport = {
  themeColor: DEFAULT_THEME.deep,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
        <GamepadBack />
      </body>
    </html>
  );
}
