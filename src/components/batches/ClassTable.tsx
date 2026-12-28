import Link from "next/link";
import { ClassStatusPill, platformName } from "@/components/batches/Pills";
import { StartClassButton } from "@/components/batches/StartClassButton";
import { cn } from "@/lib/format";
import type { ClassRow } from "@/types/batch";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" });

/**
 * Classes: a table on wide screens, cards on phones. Their own classes are highlighted and get Start class (live, with a
 * link) and the attendance count. `showBatch` = classes of several batches (each row brings its own batch).
 */
export function ClassTable({ rows, showBatch = false }: { rows: ClassRow[]; showBatch?: boolean }) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white lg:block">
        <table className="w-full text-left text-sm">
          <thead className="whitespace-nowrap bg-soft/60 text-xs uppercase tracking-wide text-muted">
            <tr>
              {!showBatch && <th className="px-4 py-3 font-medium">#</th>}
              <th className="px-4 py-3 font-medium">When</th>
              {showBatch && <th className="px-4 py-3 font-medium">Batch</th>}
              <th className="px-4 py-3 font-medium">Class</th>
              {!showBatch && <th className="px-4 py-3 font-medium">Instructor</th>}
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Link</th>
              <th className="px-4 py-3 text-center font-medium">Attendance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.id} className={cn(row.mine && !showBatch && "bg-soft/40")}>
                {!showBatch && <td className="px-4 py-3 text-muted">{row.number}</td>}
                <td className="whitespace-nowrap px-4 py-3">
                  <p className="font-medium text-ink">{day(row.starts_at)}</p>
                  <p className="text-xs text-muted">
                    {time(row.starts_at)} – {time(row.ends_at)}
                  </p>
                </td>
                {showBatch && (
                  <td className="px-4 py-3">
                    <BatchLink row={row} />
                  </td>
                )}
                <td className="min-w-44 px-4 py-3">
                  <p className="font-medium text-ink">{row.module ?? "—"}</p>
                  <p className="text-xs text-muted">
                    {row.title ?? "—"} · <span className="capitalize">{row.type ?? "—"}</span>
                  </p>
                </td>
                {!showBatch && (
                  <td className="whitespace-nowrap px-4 py-3 text-ink">
                    {row.instructor ?? "—"}
                    {row.mine && <span className="ml-1.5 rounded-full bg-soft px-1.5 text-xs font-medium text-brand-purple">You</span>}
                  </td>
                )}
                <td className="px-4 py-3">
                  <ClassStatusPill status={row.status} />
                </td>
                <td className="px-4 py-3">
                  <LinkInfo row={row} />
                  {row.has_link && (
                    <div className="mt-2">
                      <StartClassButton classId={row.id} compact />
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-center">{canTakeAttendance(row) ? <AttendanceLink row={row} /> : <span className="text-muted">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 lg:hidden">
        {rows.map((row) => (
          <li key={row.id} className={cn("rounded-2xl border bg-white p-4 text-sm", row.mine && !showBatch ? "border-brand-purple/30" : "border-line")}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-ink">
                  {!showBatch && <span className="text-muted">#{row.number} · </span>}
                  {day(row.starts_at)}
                </p>
                <p className="text-xs text-muted">
                  {time(row.starts_at)} – {time(row.ends_at)}
                </p>
              </div>
              <ClassStatusPill status={row.status} />
            </div>
            {showBatch && (
              <div className="mt-2">
                <BatchLink row={row} />
              </div>
            )}
            <p className="mt-2 font-medium text-ink">{row.module ?? "—"}</p>
            <p className="text-xs text-muted">
              {row.title ?? "—"} · <span className="capitalize">{row.type ?? "—"}</span>
            </p>
            {!showBatch && (
              <p className="mt-2 text-ink">
                <span className="text-muted">Instructor:</span> {row.instructor ?? "—"}
                {row.mine && <span className="ml-1.5 rounded-full bg-soft px-1.5 text-xs font-medium text-brand-purple">You</span>}
              </p>
            )}
            <div className="mt-1">
              <LinkInfo row={row} />
            </div>
            {(row.has_link || canTakeAttendance(row)) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {row.has_link && <StartClassButton classId={row.id} />}
                <AttendanceLink row={row} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Their own live class that wasn't cancelled: they take its attendance. */
const canTakeAttendance = (row: ClassRow) => row.mine && row.type === "live" && row.status !== "cancelled";

function AttendanceLink({ row }: { row: ClassRow }) {
  if (!canTakeAttendance(row)) return null;
  return (
    <Link href={`/attendance/${row.id}`} className="inline-flex h-9 items-center whitespace-nowrap rounded-full border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-soft">
      Attendance{row.attended !== null && ` (${row.attended})`}
    </Link>
  );
}

function BatchLink({ row }: { row: ClassRow }) {
  if (!row.batch) return null;
  return (
    <Link href={`/batches/${encodeURIComponent(row.batch.code)}/classes`} className="block hover:text-brand-purple">
      <span className="whitespace-nowrap">
        <span className="font-medium text-ink">{row.batch.name}</span> <span className="text-muted">· {row.batch.code}</span>
      </span>
      {row.batch.course && <span className="block text-xs text-muted">{row.batch.course}</span>}
    </Link>
  );
}

/** Live: the platform and the recording once added. Recorded: a video. */
function LinkInfo({ row }: { row: ClassRow }) {
  if (row.type === "recorded") return <span className="text-xs text-muted">Recorded video</span>;
  if (row.type !== "live") return <span className="text-muted">—</span>;
  return (
    <span className="text-xs text-muted">
      {platformName(row.platform) ?? "Live"}
      {row.mine && !row.has_link && row.status !== "cancelled" && !row.over && <span className="block text-amber-700">No link yet</span>}
      {row.recording && <span className="block">Recording: {row.recording}</span>}
    </span>
  );
}
