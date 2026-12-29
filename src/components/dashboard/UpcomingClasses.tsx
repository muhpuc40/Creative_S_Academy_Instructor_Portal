"use client";

import Link from "next/link";
import { useState } from "react";
import { StartClassButton } from "@/components/batches/StartClassButton";
import { EmptyBox } from "@/components/panel/EmptyBox";
import { clockTime, shortDate, weekday } from "@/lib/format";
import type { UpcomingClass } from "@/types/dashboard";

/** About as tall as the calendar beside it. */
const FIRST = 5;

/** Their next classes in every batch, soonest first: the first few, then all of them. */
export function UpcomingClasses({ classes }: { classes: UpcomingClass[] }) {
  const [all, setAll] = useState(false);
  const rows = all ? classes : classes.slice(0, FIRST);

  return (
    <section>
      <h3 className="mb-3 text-base font-semibold text-ink sm:text-lg">
        Upcoming classes {classes.length > 0 && <span className="text-sm font-normal text-muted">({classes.length})</span>}
      </h3>
      {classes.length === 0 ? (
        <EmptyBox title="No upcoming classes" text="Classes an admin gives you show up here." />
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <Row key={row.id} row={row} />
          ))}
        </ul>
      )}
      {classes.length > FIRST && (
        <button
          type="button"
          onClick={() => setAll(!all)}
          className="mt-3 h-10 w-full rounded-xl border border-line bg-white text-sm font-semibold text-ink hover:border-brand hover:text-brand"
        >
          {all ? "Show less" : `Show all ${classes.length} classes`}
        </button>
      )}
    </section>
  );
}

function Row({ row }: { row: UpcomingClass }) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-4">
        {/* the date, like a page of a desk calendar */}
        <span className="w-14 shrink-0 rounded-xl bg-soft py-2 text-center">
          <span className="block text-xs font-medium text-muted">{weekday(row.starts_at)}</span>
          <span className="block text-sm font-semibold text-ink">{shortDate(row.starts_at, false)}</span>
        </span>
        <div className="min-w-0 text-sm text-muted">
          <p className="font-medium text-ink">{row.title ?? "Class"}</p>
          <p>
            {clockTime(row.starts_at)} – {clockTime(row.ends_at)} · {row.live ? "Live" : "Recorded"}
          </p>
          <p>
            <Link href={`/batches/${encodeURIComponent(row.batch.code)}/classes`} className="hover:text-brand">
              {row.batch.name}
            </Link>
            {row.live && !row.has_link && <span className="text-amber-700"> · No link yet</span>}
          </p>
        </div>
      </div>
      {row.has_link && <StartClassButton classId={row.id} />}
    </li>
  );
}
