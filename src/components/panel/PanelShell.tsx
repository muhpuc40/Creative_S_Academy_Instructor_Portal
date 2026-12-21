"use client";

import { useCallback, useState } from "react";
import { PageScrollbar } from "@/components/shared/PageScrollbar";
import { useOverlay } from "@/hooks/useOverlay";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

/** Sidebar + topbar frame of the panel. `bell` and `account` (the signed-in instructor's badge) are server components, streamed in. */
export function PanelShell({ bell, account, children }: { bell: React.ReactNode; account: React.ReactNode; children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useOverlay(menuOpen, closeMenu); // phones: the sidebar is a drawer

  return (
    <>
      <Sidebar open={menuOpen} onClose={closeMenu} />
      <Topbar onMenu={() => setMenuOpen(true)} bell={bell} account={account} />
      {/* same scroll setup as the student panel: the page scrolls behind the fixed topbar (64px) */}
      <div id="page-scroll" className="page-scroll pt-16 [--nav-h:4rem] lg:pl-64">
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <PageScrollbar />
    </>
  );
}
