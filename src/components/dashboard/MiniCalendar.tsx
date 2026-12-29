"use client";

import { useMemo, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";
import { clockTime, cn, dayKey } from "@/lib/format";
import type { UpcomingClass } from "@/types/dashboard";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_MS = 86_400_000;
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const longDayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

/** "2026-12-05" for a UTC date (the grid's days are plain calendar days, no time zone). */
const keyOf = (date: Date) => date.toISOString().slice(0, 10);

/**
 * A plain month calendar (Sunday first, 6 weeks; the days around the month faint), the same as the student
 * dashboard's. Days with a class (Bangladesh days) get a dot; click a day to see its classes, below.
 */
export function MiniCalendar({ classes }: { classes: UpcomingClass[] }) {
  const today = dayKey(new Date());
  const [year, month] = today.split("-").map(Number);
  const [view, setView] = useState({ year, month }); // month 1-12
  const [selected, setSelected] = useState(today);

  const byDay = useMemo(() => {
    const days = new Map<string, UpcomingClass[]>();
    for (const row of classes) {
      const key = dayKey(row.starts_at);
      days.set(key, [...(days.get(key) ?? []), row]);
    }
    return days;
  }, [classes]);

  const first = Date.UTC(view.year, view.month - 1, 1);
  const start = first - new Date(first).getUTCDay() * DAY_MS; // the Sunday on or before the 1st
  const cells = Array.from({ length: 42 }, (_, i) => new Date(start + i * DAY_MS));
  const onSelected = byDay.get(selected) ?? [];

  const move = (step: number) =>
    setView(({ year: y, month: m }) => {
      const next = new Date(Date.UTC(y, m - 1 + step, 1));
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() + 1 };
    });
  const pick = (key: string) => {
    setSelected(key);
    const [y, m] = key.split("-").map(Number);
    if (y !== view.year || m !== view.month) setView({ year: y, month: m }); // a grey day opens its month
  };

  return (
    <section aria-label="Calendar" className="overflow-hidden rounded-2xl border border-line bg-white">
      <header className="flex items-center gap-2 px-4 py-3">
        <h3 className="flex-1 font-semibold text-ink">{monthFormat.format(first)}</h3>
        <button
          type="button"
          onClick={() => pick(today)}
          className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-ink hover:border-brand/40 hover:text-brand"
        >
          Today
        </button>
        <button type="button" onClick={() => move(-1)} aria-label="Previous month" className="grid size-8 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink">
          <ChevronLeftIcon className="size-4" />
        </button>
        <button type="button" onClick={() => move(1)} aria-label="Next month" className="grid size-8 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink">
          <ChevronRightIcon className="size-4" />
        </button>
      </header>

      <div className="grid grid-cols-7 px-3 pb-2 text-center">
        {WEEKDAYS.map((day) => (
          <span key={day} className="pb-2 text-xs font-medium text-muted">
            {day}
          </span>
        ))}
        {cells.map((date) => {
          const key = keyOf(date);
          const items = byDay.get(key) ?? [];
          const outside = date.getUTCMonth() + 1 !== view.month;
          return (
            <button
              key={key}
              type="button"
              onClick={() => pick(key)}
              aria-pressed={key === selected}
              aria-label={`${longDayFormat.format(date)}${items.length ? `, ${items.length} ${items.length > 1 ? "classes" : "class"}` : ""}`}
              className="group grid place-items-center py-0.5"
            >
              <span
                className={cn(
                  "relative grid size-9 place-items-center rounded-full text-sm transition",
                  key === today
                    ? "bg-brand-gradient font-semibold text-white"
                    : key === selected
                      ? "font-semibold text-ink ring-2 ring-brand-purple"
                      : outside
                        ? "text-muted/40 group-hover:bg-soft"
                        : "text-ink group-hover:bg-soft",
                  key === today && key === selected && "ring-2 ring-brand-purple ring-offset-2 ring-offset-white",
                )}
              >
                {date.getUTCDate()}
                {items.length > 0 && (
                  <span className={cn("absolute bottom-1 size-1 rounded-full", key === today ? "bg-white" : outside ? "bg-brand/40" : "bg-brand")} aria-hidden />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* the chosen day */}
      <div className="border-t border-line px-4 py-3">
        <p className="text-sm font-semibold text-ink">{longDayFormat.format(new Date(`${selected}T00:00:00Z`))}</p>
        {onSelected.length ? (
          <ul className="mt-2 space-y-1.5">
            {onSelected.map((row) => (
              <li key={row.id} className="flex gap-2 text-sm">
                <span className="w-16 shrink-0 whitespace-nowrap tabular-nums text-muted">{clockTime(row.starts_at)}</span>
                <span className="min-w-0 text-ink">
                  {row.title ?? "Class"} <span className="block text-xs text-muted">{row.batch.name}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-muted">No class on this day.</p>
        )}
        <p className="mt-3 flex items-center gap-1.5 border-t border-line pt-3 text-xs text-muted">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden /> Your class
        </p>
      </div>
    </section>
  );
}
