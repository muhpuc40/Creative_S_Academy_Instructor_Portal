import { BookIcon, ChatIcon, HomeIcon, MessagesIcon, SendIcon, SettingsIcon, TrendingIcon, UserIcon } from "@/components/ui/Icons";

// Sidebar: only pages that exist.
export const panelNav = [
  { label: "Dashboard", href: "/", icon: HomeIcon },
  { label: "My Batches", href: "/batches", icon: BookIcon },
  { label: "Live chat", href: "/live-chat", icon: MessagesIcon },
  { label: "My Earnings", href: "/earnings", icon: TrendingIcon },
  { label: "Payout Requests", href: "/payouts", icon: SendIcon },
  { label: "My Profile", href: "/profile", icon: UserIcon },
  { label: "Support", href: "/support", icon: ChatIcon },
  { label: "Settings", href: "/settings", icon: SettingsIcon },
] as const;

type NavItem = (typeof panelNav)[number];

/** The nav item for the current path (longest match wins; "/" only matches itself). */
export function activeNavItem(pathname: string): NavItem | undefined {
  // an exam's / assignment's grading page and a class's attendance belong to My Batches
  if (/^\/(exams|assignments|attendance)\/\d+/.test(pathname)) pathname = "/batches/grading";
  return [...panelNav]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`)));
}

/** Pages reached from the topbar, not the sidebar. */
const otherTitles: Record<string, string> = { "/notifications": "Notifications" };

export function pageTitle(pathname: string): string {
  return activeNavItem(pathname)?.label ?? otherTitles[pathname] ?? "Dashboard";
}
