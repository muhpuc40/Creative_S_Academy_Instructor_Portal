import { Suspense } from "react";
import { AccountBadge, Badge } from "@/components/panel/AccountBadge";
import { PanelShell } from "@/components/panel/PanelShell";

/**
 * The instructor panel (sidebar + topbar). Logged-out visitors never get here: proxy.ts sends them
 * to /login. The badge asks Laravel who the instructor is (inside <Suspense>, so the shell shows at
 * once) and signs out an expired token.
 */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <PanelShell
      account={
        <Suspense fallback={<Badge name={null} />}>
          <AccountBadge />
        </Suspense>
      }
    >
      {children}
    </PanelShell>
  );
}
