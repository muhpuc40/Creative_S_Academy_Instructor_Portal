export const siteConfig = {
  name: "Creative S Academy",
  panel: "Instructor panel",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3002").replace(/\/+$/, ""),
  mainSite: (process.env.NEXT_PUBLIC_MAIN_SITE_URL ?? "https://creative-s-academy.com").replace(/\/+$/, ""),
  themeColor: "#8437e7",
} as const;

/** The Android app, once published. Empty package = no app yet (the "Open in app" bar stays hidden). */
export const androidApp = {
  package: process.env.NEXT_PUBLIC_ANDROID_PACKAGE ?? "",
} as const;

export const routes = {
  home: "/",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  settings: "/settings",
  profile: "/profile",
  support: "/support",
  newTicket: "/support/new",
  /** A support ticket's page, by its number: /support/TKT-2612-0001 */
  ticket: (ticketNo: string) => `/support/${encodeURIComponent(ticketNo)}`,
} as const;
