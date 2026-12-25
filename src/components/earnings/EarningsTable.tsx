import { StatusPill } from "@/components/panel/StatusPill";
import { shortDate, taka } from "@/lib/format";
import type { EarningRow } from "@/types/earning";

/** Every share, newest first: a table on wide screens, cards on phones. */
export function EarningsTable({ rows }: { rows: EarningRow[] }) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white lg:block">
        <table className="w-full text-left text-sm">
          <thead className="whitespace-nowrap bg-soft/60 text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Batch</th>
              <th className="px-4 py-3 font-medium">Code</th>
              <th className="px-4 py-3 font-medium">Course</th>
              <th className="px-4 py-3 text-right font-medium">Live</th>
              <th className="px-4 py-3 text-right font-medium">Recorded</th>
              <th className="px-4 py-3 font-medium">Note</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{shortDate(row.created_at)}</td>
                <td className="whitespace-nowrap px-4 py-3 font-medium text-ink">{row.batch.name ?? "Deleted batch"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{row.batch.code ?? "—"}</td>
                <td className="px-4 py-3 text-ink">{row.batch.course ?? "—"}</td>
                <td className="px-4 py-3 text-right text-ink">{row.live_count}</td>
                <td className="px-4 py-3 text-right text-ink">{row.recorded_count}</td>
                <td className="min-w-40 px-4 py-3 text-ink wrap-anywhere">{row.note ?? "—"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-ink">{taka(row.amount)}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <Status row={row} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 lg:hidden">
        {rows.map((row) => (
          <li key={row.id} className="rounded-2xl border border-line bg-white p-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 font-semibold text-ink">
                {row.batch.name ?? "Deleted batch"} {row.batch.code && <span className="font-normal text-muted">· {row.batch.code}</span>}
              </p>
              <p className="shrink-0 font-semibold text-ink">{taka(row.amount)}</p>
            </div>
            {row.batch.course && <p className="mt-0.5 text-ink">{row.batch.course}</p>}
            <p className="mt-1 text-xs text-muted">
              {shortDate(row.created_at)} · {row.live_count} live, {row.recorded_count} recorded
            </p>
            <div className="mt-2">
              <Status row={row} />
            </div>
            {row.note && <p className="mt-2 text-ink wrap-anywhere">Note: {row.note}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

/** ● On hold, with the day it ends / ● Available */
function Status({ row }: { row: EarningRow }) {
  if (row.status === "available") return <StatusPill tone="green">Available</StatusPill>;
  return (
    <>
      <StatusPill tone="blue">On hold</StatusPill>
      {row.available_at && <span className="mt-1 block text-xs text-muted">until {shortDate(row.available_at)}</span>}
    </>
  );
}
