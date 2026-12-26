import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";
import { SHARE_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { siteName: SITE_NAME, type: "website", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#14161a",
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
