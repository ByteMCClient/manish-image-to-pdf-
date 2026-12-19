import type { Metadata, Viewport } from "next";
import "./globals.css";
import SiteFooter from "@/components/SiteFooter";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} – Free PDF Tools, Simple, Fast & Private`, template: `%s – ${SITE_NAME}` },
  description: "Free online PDF tools: image to PDF, merge, split, compress, rotate, convert and more. Everything runs in your browser, your files never leave your device.",
  openGraph: { title: `${SITE_NAME} – Free PDF Tools`, description: "Every tool you need to work with PDFs in one place. Free and private.", url: SITE_URL, siteName: SITE_NAME, type: "website" },
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%232563eb'/><path d='M9 8h9l5 5v11H9z' fill='white'/></svg>" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#2563eb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}<SiteFooter /></body>
    </html>
  );
}
