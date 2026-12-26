import type { Metadata, Viewport } from "next";
import { SiteHeader } from "@/components/site-header";
import { DEFAULT_THEME } from "@/lib/theme";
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
    <html lang="en">
      <body>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
      </body>
    </html>
  );
}
