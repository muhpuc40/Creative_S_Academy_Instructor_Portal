"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";
import type { ShareItem } from "@/types/dashboard";
import { CourseShareCard } from "./CourseShareCard";

/**
 * All courses and combos on sale, the same row as the affiliate panel's: cards in one row that slides sideways: 4 on desktop, 2 on tablets, about 1.2 on phones (the next
 * card peeks in). The arrows (tablet and up; phones swipe) move one screen of cards. No library:
 * CSS scroll-snap does the sliding.
 */
export function ShareCourses({ items }: { items: ShareItem[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => setEdges({ prev: el.scrollLeft > 4, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
    const observer = new ResizeObserver(update); // also runs once now
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  const slide = (direction: 1 | -1) => track.current?.scrollBy({ left: direction * track.current.clientWidth, behavior: "smooth" });

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-ink sm:text-lg">All courses</h3>
          <p className="mt-0.5 text-sm text-muted">Share a course with your students and friends.</p>
        </div>
        {(edges.prev || edges.next) && (
          <div className="hidden shrink-0 gap-2 sm:flex">
            <ArrowButton label="Previous courses" disabled={!edges.prev} onClick={() => slide(-1)}>
              <ChevronLeftIcon className="size-5" />
            </ArrowButton>
            <ArrowButton label="Next courses" disabled={!edges.next} onClick={() => slide(1)}>
              <ChevronRightIcon className="size-5" />
            </ArrowButton>
          </div>
        )}
      </div>

      <div ref={track} className="scrollbar-none -mx-1 flex snap-x snap-mandatory scroll-px-1 gap-4 overflow-x-auto scroll-smooth px-1 pb-1">
        {items.map((item) => (
          <div key={`${item.type}-${item.id}`} className="shrink-0 basis-[82%] snap-start sm:basis-[calc((100%-1rem)/2)] xl:basis-[calc((100%-3rem)/4)]">
            <CourseShareCard item={item} />
          </div>
        ))}
      </div>
    </section>
  );
}

function ArrowButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-10 place-items-center rounded-full border border-line bg-white text-ink transition",
        disabled ? "cursor-default opacity-40" : "hover:border-brand hover:text-brand",
      )}
    >
      {children}
    </button>
  );
}
