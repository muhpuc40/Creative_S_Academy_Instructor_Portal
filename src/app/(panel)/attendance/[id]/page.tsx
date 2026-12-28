import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClassStatusPill } from "@/components/batches/Pills";
import { ActionButton } from "@/components/grading/ActionButton";
import { listHref, ListControls, readListParams } from "@/components/grading/ListControls";
import { DetailHeader } from "@/components/panel/DetailHeader";
import { NotApproved } from "@/components/panel/NotApproved";
import { ListSkeleton, LoadError } from "@/components/panel/PageTitle";
import { Pager } from "@/components/panel/Pager";
import { StatusPill } from "@/components/panel/StatusPill";
import { formatDateTime } from "@/lib/format";
import { getMe } from "@/lib/auth/session";
import { getClassAttendance } from "@/lib/instructor";
import type { AttendancePage, AttendanceStatus } from "@/types/grading";

export const metadata: Metadata = { title: "Attendance" };

const FILTERS = ["all", "present", "late", "excused", "absent"];
const STATUSES: AttendanceStatus[] = ["present", "late", "excused", "absent"];
const LABEL: Record<AttendanceStatus, string> = { present: "Present", late: "Late", excused: "Excused", absent: "Absent" };
const TONE = { present: "green", late: "amber", excused: "blue", absent: "red" } as const;
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" }).toLowerCase();

/**
 * /attendance/{class id}: their own live class, a page of its own like /exams/{id}. Students who join through the website are recorded by themselves;
 * the instructor sets present / late / absent once the class has started, excused any time. Someone else's class is a 404.
 */
export default async function AttendancePage({ params, searchParams }: PageProps<"/attendance/[id]">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const { filter, search, page } = readListParams(await searchParams, FILTERS);

  return (
    <Suspense key={`${filter}-${search}-${page}`} fallback={<ListSkeleton rows={3} />}>
      <Attendance id={id} filter={filter} search={search} page={page} />
    </Suspense>
  );
}

async function Attendance({ id, filter, search, page }: { id: string; filter: string; search: string; page: number }) {
  const me = await getMe();
  if (!me) return <LoadError />;
  if (me.approval !== "approved") return <NotApproved approval={me.approval} what="classes" />;

  const data = await getClassAttendance(id, filter, search, page);
  if (data === "missing") notFound();
  if (!data) return <LoadError />;
  return <View data={data} filter={filter} search={search} />;
}

function View({ data, filter, search }: { data: AttendancePage; filter: string; search: string }) {
  const { class: cls, counts, meta } = data;
  const base = `/attendance/${cls.id}`;
  const cancelled = cls.status === "cancelled";
  const absentTotal = counts.absent + (cls.ended ? counts.no_record : 0);

  return (
    <div className="space-y-6">
      <DetailHeader
        title={cls.title ?? "Live class"}
        badges={<ClassStatusPill status={cls.status} />}
        description={`${cls.batch.code} · ${cls.module ?? "—"} · ${formatDateTime(cls.starts_at)} – ${time(cls.ends_at)}`}
        backHref={`/batches/${encodeURIComponent(cls.batch.code)}/classes`}
      />

      <p className="rounded-2xl border border-line bg-white px-4 py-3 text-sm text-muted">
        {cancelled
          ? "This class was cancelled: attendance can't be changed."
          : !cls.started
            ? "The class hasn't started. You can mark a student excused now; present, late and absent once it starts."
            : !cls.ended
              ? "The class is on now. Students who join through the website are recorded automatically."
              : "The class is over. A student with no mark counts as absent."}
      </p>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STATUSES.map((status) => (
          <div key={status} className="rounded-2xl border border-line bg-white p-4">
            <p className="text-sm text-muted">{LABEL[status]}</p>
            <p className="mt-1 font-heading text-xl font-bold text-ink">{status === "absent" ? absentTotal : counts[status]}</p>
            <p className="mt-0.5 text-xs text-muted">
              {status === "present"
                ? `of ${counts.students} students`
                : status === "absent"
                  ? cls.ended
                    ? `${counts.no_record} with no mark`
                    : `${counts.no_record} not joined yet`
                  : status === "late"
                    ? "joined 10+ minutes late"
                    : "don't count against them"}
            </p>
          </div>
        ))}
      </div>

      <ListControls
        base={base}
        filters={FILTERS.map((key) => ({ key, label: key === "all" ? "All" : LABEL[key as AttendanceStatus] }))}
        filter={filter}
        search={search}
      />

      {data.data.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-line bg-white p-8 text-center">
          <h3 className="font-semibold text-ink">{search || filter !== "all" ? "No student matches" : "No students yet"}</h3>
        </section>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white lg:block">
            <table className="w-full text-left text-sm">
              <thead className="whitespace-nowrap bg-soft/60 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium">Recorded by</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Set to</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.data.map((row) => (
                  <tr key={row.enrollment_id}>
                    <td className="px-4 py-3 font-medium text-ink">{row.name}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-ink">
                      <Joined row={row} />
                    </td>
                    <td className="px-4 py-3 text-muted">{row.recorded_by ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Mark status={row.status} ended={cls.ended} />
                    </td>
                    <td className="px-4 py-3">
                      <SetTo row={row} classId={cls.id} started={cls.started} cancelled={cancelled} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 lg:hidden">
            {data.data.map((row) => (
              <li key={row.enrollment_id} className="rounded-2xl border border-line bg-white p-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 font-semibold text-ink">{row.name}</p>
                  <Mark status={row.status} ended={cls.ended} />
                </div>
                <p className="mt-1 text-xs text-muted">
                  Joined: <Joined row={row} /> {row.recorded_by && <>· {row.recorded_by}</>}
                </p>
                <div className="mt-3">
                  <SetTo row={row} classId={cls.id} started={cls.started} cancelled={cancelled} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <Pager page={meta.current_page} lastPage={meta.last_page} href={listHref(base, filter, search)} />
    </div>
  );
}

function Joined({ row }: { row: AttendancePage["data"][number] }) {
  if (!row.first_joined_at) return <span className="text-muted">—</span>;
  return (
    <>
      {time(row.first_joined_at)}
      {row.join_count > 1 && <span className="text-xs text-muted"> · joined {row.join_count} times</span>}
    </>
  );
}

function Mark({ status, ended }: { status: AttendanceStatus | null; ended: boolean }) {
  if (status) return <StatusPill tone={TONE[status]}>{LABEL[status]}</StatusPill>;
  return <StatusPill tone={ended ? "red" : "grey"}>{ended ? "Absent" : "Not yet"}</StatusPill>;
}

/** Present / Late / Excused / Absent: present, late and absent only once the class has started; nothing when cancelled. */
function SetTo({ row, classId, started, cancelled }: { row: AttendancePage["data"][number]; classId: number; started: boolean; cancelled: boolean }) {
  return (
    <div className="flex flex-wrap justify-start gap-1.5 lg:justify-end">
      {STATUSES.map((status) => (
        <ActionButton
          key={status}
          path={`classes/${classId}/attendance/${row.enrollment_id}`}
          method="PUT"
          body={{ status }}
          active={row.status === status}
          disabled={cancelled || row.status === status || (status !== "excused" && !started)}
          title={!started && status !== "excused" ? "Once the class has started" : undefined}
        >
          {LABEL[status]}
        </ActionButton>
      ))}
    </div>
  );
}
