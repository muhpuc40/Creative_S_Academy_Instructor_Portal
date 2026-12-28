"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";

/**
 * The batch page's tabs (one page each), in one line. On a phone: a box that swipes sideways, with the open tab kept in view.
 * A faded edge with an arrow shows on each side that has more tabs.
 */
export function BatchTabs({ code, counts }: { code: string; counts: { classes: number; exams: number; assignments: number; students: number } }) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const [more, setMore] = useState({ left: false, right: false });
  const base = `/batches/${encodeURIComponent(code)}`;
  const tabs = [
    { href: base, label: "Overview" },
    { href: `${base}/classes`, label: "Class schedule", count: counts.classes },
    { href: `${base}/exams`, label: "Exams", count: counts.exams },
    { href: `${base}/assignments`, label: "Assignments", count: counts.assignments },
    { href: `${base}/students`, label: "Students", count: counts.students },
    { href: `${base}/fund`, label: "Instructor fund" },
  ];
  const current = decodeURIComponent(pathname);

  // center the open tab (moves only this row, not the page)
  useEffect(() => {
    const nav = navRef.current;
    const tab = nav?.querySelector('[aria-current="page"]');
    if (!nav || !tab) return;
    const box = nav.getBoundingClientRect();
    const item = tab.getBoundingClientRect();
    nav.scrollBy({ left: item.left + item.width / 2 - (box.left + box.width / 2), behavior: "smooth" });
  }, [pathname]);

  // which sides have hidden tabs (the observer also runs once at the start)
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const update = () => {
      const left = nav.scrollLeft > 4;
      const right = nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4;
      setMore((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    };
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    if (nav.firstElementChild) observer.observe(nav.firstElementChild);
    nav.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      nav.removeEventListener("scroll", update);
    };
  }, []);

  const slide = (direction: 1 | -1) => navRef.current?.scrollBy({ left: direction * navRef.current.clientWidth * 0.6, behavior: "smooth" });

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-white md:rounded-none md:border-0 md:border-b md:bg-transparent">
      <nav
        ref={navRef}
        aria-label="Batch"
        className="scrollbar-none overflow-x-auto overscroll-x-contain"
      >
        <ul className="flex w-max gap-1 whitespace-nowrap p-1.5 md:gap-6 md:p-0">
          {tabs.map((tab) => {
            const active = current === decodeURIComponent(tab.href);
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition md:h-auto md:gap-2 md:rounded-none md:border-b-2 md:px-0 md:pb-3",
                    active
                      ? "bg-brand-purple text-white md:border-brand-purple md:bg-transparent md:text-brand-purple"
                      : "text-muted hover:bg-soft hover:text-ink md:border-transparent md:hover:bg-transparent",
                  )}
                >
                  {tab.label}
                  {tab.count !== undefined && <span className={cn("rounded-full px-1.5 text-xs", active ? "bg-white/20 md:bg-soft" : "bg-slate-100")}>{tab.count}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {more.left && <MoreTabs side="left" onClick={() => slide(-1)} />}
      {more.right && <MoreTabs side="right" onClick={() => slide(1)} />}
    </div>
  );
}

/** The faded edge and arrow over the row: more tabs this way. */
function MoreTabs({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-y-0 flex w-14 items-center from-white from-50% to-transparent md:from-[#f6f5fa]",
        side === "left" ? "left-0 justify-start bg-linear-to-r" : "right-0 justify-end bg-linear-to-l",
      )}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={side === "left" ? "Show previous tabs" : "Show more tabs"}
        className="pointer-events-auto grid size-7 place-items-center rounded-full bg-soft text-brand-purple"
      >
        <Icon className="size-5" />
      </button>
    </div>
  );
}
