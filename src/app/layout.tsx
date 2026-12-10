import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { OpenInApp } from "@/components/app/OpenInApp";
import { siteConfig } from "@/config/site";
import "./globals.css";

// Self-hosted fonts (Inter for text, Poppins for headings), the same as the main website.
const inter = localFont({ src: "../fonts/inter-latin-variable.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });
const poppins = localFont({
  src: [
    { path: "../fonts/poppins-latin-500-normal.woff2", weight: "500" },
    { path: "../fonts/poppins-latin-600-normal.woff2", weight: "600" },
    { path: "../fonts/poppins-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-poppins",
  display: "swap",
});

// A private panel: no SEO, never indexed.
export const metadata: Metadata = {
  title: { default: siteConfig.panel, template: `%s | ${siteConfig.panel}` },
  applicationName: `${siteConfig.name} ${siteConfig.panel}`,
  robots: { index: false, follow: false },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = { themeColor: siteConfig.themeColor };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="min-h-screen">
        {children}
        <OpenInApp />
      </body>
    </html>
  );
}
