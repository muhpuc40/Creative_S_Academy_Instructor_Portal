import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** /manifest.webmanifest: the panel on a phone's Home Screen. iPhones show browser notifications only from there. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.name} ${siteConfig.panel}`,
    short_name: siteConfig.panel,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: siteConfig.themeColor,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
