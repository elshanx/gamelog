import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/site-footer";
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
      <body className="flex min-h-svh flex-col">
        <SiteHeader />
        <main id="main" tabIndex={-1} className="grow focus:outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
