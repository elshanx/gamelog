import type { Metadata, Viewport } from "next";
import { Anybody, Onest } from "next/font/google";
import { GamepadBack } from "@/components/gamepad-back";
import { SiteHeader } from "@/components/site-header";
import { DEFAULT_THEME } from "@/lib/theme";
import "./globals.css";

const anybody = Anybody({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-anybody" });
const onest = Onest({ subsets: ["latin", "latin-ext"], variable: "--font-onest" });

export const metadata: Metadata = {
  title: "gamelog",
};

export const viewport: Viewport = {
  themeColor: DEFAULT_THEME.deep,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anybody.variable} ${onest.variable}`}>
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
