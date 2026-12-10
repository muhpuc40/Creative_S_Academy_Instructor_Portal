"use client";

import { useCallback, useState } from "react";
import { useOverlay } from "@/hooks/useOverlay";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

/** Sidebar + topbar frame of the panel. `account` is the signed-in instructor's badge (a server component, streamed in). */
export function PanelShell({ account, children }: { account: React.ReactNode; children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useOverlay(menuOpen, closeMenu); // phones: the sidebar is a drawer

  return (
    <>
      <Sidebar open={menuOpen} onClose={closeMenu} />
      <Topbar onMenu={() => setMenuOpen(true)} account={account} />
      <div className="pt-16 lg:pl-64">
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </>
  );
}
