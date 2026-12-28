"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";

/**
 * A one-line row of links (the batch tabs, the filters) that swipes sideways when it doesn't fit, with no scrollbar.
 * On a phone it's a white box. The open link (aria-current="page") is kept in view, and a faded edge with an arrow
 * shows on each side that has more. `current` = which link is open.
 */
export function ScrollRow({ label, current, className, children }: { label: string; current: string; className?: string; children: React.ReactNode }) {
  const navRef = useRef<HTMLElement>(null);
  const [more, setMore] = useState({ left: false, right: false });

  // center the open link (moves only this row, not the page)
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector('[aria-current="page"]');
    if (!nav || !link) return;
    const box = nav.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    nav.scrollBy({ left: item.left + item.width / 2 - (box.left + box.width / 2), behavior: "smooth" });
  }, [current]);

  // which sides have hidden links (the observer also runs once at the start)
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
    <div className={cn("relative min-w-0 overflow-hidden rounded-2xl border border-line bg-white md:rounded-none md:border-0 md:bg-transparent", className)}>
      <nav ref={navRef} aria-label={label} className="scrollbar-none overflow-x-auto overscroll-x-contain">
        {children}
      </nav>
      {more.left && <More side="left" onClick={() => slide(-1)} />}
      {more.right && <More side="right" onClick={() => slide(1)} />}
    </div>
  );
}

/** The faded edge and arrow over the row: more this way. */
function More({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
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
        aria-label={side === "left" ? "Show previous" : "Show more"}
        className="pointer-events-auto grid size-7 place-items-center rounded-full bg-soft text-brand-purple"
      >
        <Icon className="size-5" />
      </button>
    </div>
  );
}
