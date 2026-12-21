"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { GlobeIcon, MenuIcon } from "@/components/ui/Icons";
import { pageTitle } from "@/config/nav";
import { siteConfig } from "@/config/site";

/** Round icon button of the topbar. */
export const topbarIconButton =
  "grid size-10 place-items-center rounded-full text-muted transition hover:bg-soft hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** Top bar of the panel: page title, main website link, the notification bell and the instructor's avatar. */
export function Topbar({ onMenu, bell, account }: { onMenu: () => void; bell: React.ReactNode; account: React.ReactNode }) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6 lg:left-64">
      <button type="button" onClick={onMenu} aria-label="Open menu" className="grid size-10 place-items-center rounded-lg text-ink hover:bg-soft lg:hidden">
        <MenuIcon />
      </button>

      <h1 className="truncate text-lg font-semibold text-ink">
        <Suspense fallback="Dashboard">
          <PageName />
        </Suspense>
      </h1>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <a href={siteConfig.mainSite} target="_blank" rel="noopener" title="Visit website" aria-label="Visit website" className={topbarIconButton}>
          <GlobeIcon className="size-5" />
        </a>
        {bell}
        <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden />
        {account}
      </div>
    </header>
  );
}

function PageName() {
  return pageTitle(usePathname());
}
