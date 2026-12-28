"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScrollRow } from "@/components/panel/ScrollRow";
import { cn } from "@/lib/format";

/**
 * The batch page's tabs (one page each), in one line. On a phone: a box that swipes sideways (ScrollRow).
 */
export function BatchTabs({ code, counts }: { code: string; counts: { classes: number; exams: number; assignments: number; students: number } }) {
  const pathname = usePathname();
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

  return (
    <ScrollRow label="Batch" current={pathname} className="md:border-b">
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
    </ScrollRow>
  );
}
