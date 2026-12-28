import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyBox } from "@/components/batches/Pills";
import { LoadError } from "@/components/panel/PageTitle";
import { Pager } from "@/components/panel/Pager";
import { getBatchStudents } from "@/lib/instructor";
import type { StudentRow } from "@/types/batch";

export const metadata: Metadata = { title: "Students" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

/** Students tab: names and counts only (no contact details). ?search= by name, ?page= pages it. */
export default async function BatchStudentsPage({ params, searchParams }: PageProps<"/batches/[code]/students">) {
  const code = decodeURIComponent((await params).code);
  const query = await searchParams;
  const search = one(query.search).trim().slice(0, 100);
  const page = Math.max(1, Number.parseInt(one(query.page) || "1", 10) || 1);

  const students = await getBatchStudents(code, page, search);
  if (students === "missing") notFound();
  if (!students) return <LoadError />;
  const { totals, data, meta } = students;
  const base = `/batches/${encodeURIComponent(code)}/students`;
  const href = (n: number) => {
    const qs = new URLSearchParams({ ...(search ? { search } : {}), ...(n > 1 ? { page: String(n) } : {}) }).toString();
    return qs ? `${base}?${qs}` : base;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Attendance counts the {totals.live_classes} live {totals.live_classes === 1 ? "class" : "classes"} that are over.
        </p>
        <form action={base} className="flex gap-2">
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search by name..."
            aria-label="Search by name"
            className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-brand-purple sm:w-60"
          />
          <button type="submit" className="h-10 rounded-xl border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-soft">
            Search
          </button>
          {search && (
            <Link href={base} className="inline-flex h-10 items-center px-2 text-sm font-medium text-muted hover:text-ink">
              Reset
            </Link>
          )}
        </form>
      </div>

      {data.length === 0 ? (
        <EmptyBox title={search ? "No student matches" : "No students yet"} text={search ? undefined : "Students show up here once their first payment is verified."} />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="whitespace-nowrap bg-soft/60 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Progress</th>
                  <th className="px-4 py-3 font-medium">Attendance</th>
                  <th className="px-4 py-3 font-medium">Assignments</th>
                  <th className="px-4 py-3 font-medium">Exams</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.map((student, i) => (
                  <tr key={`${student.name}-${i}`}>
                    <td className="px-4 py-3 font-medium text-ink">{student.name}</td>
                    <td className="px-4 py-3">
                      <Progress student={student} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <Attendance student={student} />
                    </td>
                    <td className="px-4 py-3 text-ink">
                      {student.assignments} <span className="text-muted">/ {totals.assignments}</span>
                    </td>
                    <td className="px-4 py-3 text-ink">
                      {student.exams} <span className="text-muted">/ {totals.exams}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {data.map((student, i) => (
              <li key={`${student.name}-${i}`} className="rounded-2xl border border-line bg-white p-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 break-words font-semibold text-ink">{student.name}</p>
                  <div className="shrink-0">
                    <Progress student={student} />
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-soft/60 px-2 py-2">
                    <dt className="text-xs text-muted">Attendance</dt>
                    <dd className="font-semibold text-ink">{student.attendance.percent === null ? "—" : `${student.attendance.percent}%`}</dd>
                  </div>
                  <div className="rounded-xl bg-soft/60 px-2 py-2">
                    <dt className="text-xs text-muted">Assignments</dt>
                    <dd className="font-semibold text-ink">
                      {student.assignments}/{totals.assignments}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-soft/60 px-2 py-2">
                    <dt className="text-xs text-muted">Exams</dt>
                    <dd className="font-semibold text-ink">
                      {student.exams}/{totals.exams}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
      <Pager page={page} lastPage={meta.last_page} href={href} />
    </div>
  );
}

function Progress({ student }: { student: StudentRow }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
        <div className={student.completed ? "h-full rounded-full bg-emerald-500" : "h-full rounded-full bg-brand-purple"} style={{ width: `${Math.min(100, student.progress)}%` }} />
      </div>
      <span className="text-xs font-medium text-ink">{student.progress}%</span>
    </div>
  );
}

function Attendance({ student: { attendance } }: { student: StudentRow }) {
  if (attendance.percent === null) return <span className="text-muted">—</span>;
  return (
    <span className="text-ink">
      {attendance.percent}%{" "}
      <span className="text-xs text-muted">
        ({attendance.attended}/{attendance.possible})
      </span>
    </span>
  );
}
