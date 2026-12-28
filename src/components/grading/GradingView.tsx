import {
  AssignmentStatusPill,
  ExamStatusPill,
} from "@/components/batches/Pills";
import { ActionButton } from "@/components/grading/ActionButton";
import { GradeButton } from "@/components/grading/GradeButton";
import { InstructionButton } from "@/components/grading/InstructionButton";
import { listHref, ListControls } from "@/components/grading/ListControls";
import { DetailHeader } from "@/components/panel/DetailHeader";
import { Pager } from "@/components/panel/Pager";
import { StatusPill } from "@/components/panel/StatusPill";
import { FileIcon } from "@/components/ui/Icons";
import { formatDateTime, shortDate } from "@/lib/format";
import type { AssignmentRow, ExamRow } from "@/types/batch";
import type { GradingPage, GradingRow } from "@/types/grading";

const marks = (n: number) => String(Number(n.toFixed(2)));

/**
 * An exam's answers / an assignment's submissions, for the instructor who grades it: every student (name only)
 * with what they sent, Grade / Edit marks, and on an exam that has closed, absent marks. The admin publishes results.
 */
export function GradingView({
  page,
  filter,
  search,
}: {
  page: GradingPage;
  filter: string;
  search: string;
}) {
  const { work, counts, data, meta } = page;
  const exam = work.kind === "exam";
  const base = `/${exam ? "exams" : "assignments"}/${work.id}`;
  const fileHref = `/api/account/${exam ? `exams/${work.id}/paper` : `assignments/${work.id}/file`}`;
  const labels: Record<string, string> = {
    all: "All",
    to_mark: "To mark",
    graded: "Graded",
    absent: "Absent",
    missing: exam ? "No answer" : "Not submitted",
  };
  const countOf: Record<string, number> = {
    all: counts.students,
    to_mark: counts.to_mark,
    graded: counts.graded,
    absent: counts.absent,
    missing: counts.missing,
  };
  const sent = counts.to_mark + counts.graded;

  return (
    <div className="space-y-6">
      <DetailHeader
        title={work.title}
        badges={
          <>
            {exam ? (
              <ExamStatusPill status={work.status as ExamRow["status"]} />
            ) : (
              <AssignmentStatusPill
                status={work.status as AssignmentRow["status"]}
              />
            )}
            {exam && (
              <StatusPill tone={work.result_published ? "green" : "grey"}>
                {work.result_published ? "Result published" : "Result hidden"}
              </StatusPill>
            )}
          </>
        }
        description={
          <>
            {work.batch.code} · {work.module ?? "—"} ·{" "}
            {exam
              ? `${formatDateTime(work.starts_at)} – ${work.ends_at ? new Date(work.ends_at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" }).toLowerCase() : ""}`
              : `Due ${formatDateTime(work.due_at)}${work.allow_late ? " (late allowed)" : ""}`}{" "}
            · Out of {work.total_marks} marks
            {exam && work.pass_marks ? `, pass ${work.pass_marks}` : ""}
          </>
        }
        backHref={`/batches/${encodeURIComponent(work.batch.code)}/${exam ? "exams" : "assignments"}`}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Students", value: counts.students, hint: "in this batch" },
          {
            label: exam ? "Answers" : "Submissions",
            value: sent,
            hint: counts.late ? `${counts.late} late` : "sent",
          },
          {
            label: "To mark",
            value: counts.to_mark,
            hint: "waiting for your marks",
          },
          {
            label: exam ? "No answer / absent" : "Not submitted",
            value: counts.missing + counts.absent,
            hint:
              exam && counts.absent
                ? `${counts.absent} marked absent`
                : work.closed
                  ? "closed"
                  : "not yet",
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-line bg-white p-4">
            <p className="text-sm text-muted">{card.label}</p>
            <p className="mt-1 font-heading text-xl font-bold text-ink">
              {card.value}
            </p>
            <p className="mt-0.5 text-xs text-muted">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted">
          {exam
            ? "Students see marks after results are published."
            : "Students see marks as soon as you save them."}
          {exam &&
            !work.closed &&
            " Absent can be marked once the exam has closed."}
        </p>
        {(work.instruction ||
          work.has_file ||
          (exam && work.closed && counts.missing > 0)) && (
          <div className="flex shrink-0 flex-wrap items-start gap-2">
            {work.instruction && (
              <InstructionButton title={work.title} text={work.instruction} />
            )}
            {work.has_file && (
              <a
                href={fileHref}
                target="_blank"
                rel="noopener"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-soft">
                <FileIcon className="size-4" />{" "}
                {exam ? "Exam paper" : "Assignment file"}
              </a>
            )}
            {exam && work.closed && counts.missing > 0 && (
              <ActionButton
                path={`exams/${work.id}/absent-all`}
                confirm={`Mark the ${counts.missing} ${counts.missing === 1 ? "student" : "students"} with no answer absent?`}
                className="h-9 px-4 text-sm">
                Mark all without an answer absent
              </ActionButton>
            )}
          </div>
        )}
      </div>

      <ListControls
        base={base}
        filters={page.filters.map((key) => ({
          key,
          label: labels[key] ?? key,
          count: countOf[key],
        }))}
        filter={filter}
        search={search}
      />

      {data.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-line bg-white p-8 text-center">
          <h3 className="font-semibold text-ink">
            {search || filter !== "all"
              ? "No student matches"
              : "No students yet"}
          </h3>
        </section>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white lg:block">
            <table className="w-full text-left text-sm">
              <thead className="whitespace-nowrap bg-soft/60 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 font-medium">File</th>
                  <th className="px-4 py-3 font-medium">Marks</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.map((row) => (
                  <tr key={row.enrollment_id} className="align-top">
                    <td className="px-4 py-3 font-medium text-ink">
                      {row.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <Submitted row={row} />
                    </td>
                    <td className="px-4 py-3">
                      <AnswerFile row={row} />
                    </td>
                    <td className="min-w-32 px-4 py-3">
                      <Marks row={row} total={work.total_marks} />
                    </td>
                    <td className="px-4 py-3">
                      <Status row={row} closed={work.closed} exam={exam} />
                      <GradedBy row={row} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Actions
                        row={row}
                        workId={work.id}
                        exam={exam}
                        closed={work.closed}
                        total={work.total_marks}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 lg:hidden">
            {data.map((row) => (
              <li
                key={row.enrollment_id}
                className="rounded-2xl border border-line bg-white p-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 font-semibold text-ink">{row.name}</p>
                  <Status row={row} closed={work.closed} exam={exam} />
                </div>
                <GradedBy row={row} />
                {row.result?.submitted_at && (
                  <div className="mt-2 flex flex-col items-start gap-1">
                    <Submitted row={row} />
                    <AnswerFile row={row} />
                    {row.result.marks !== null && (
                      <Marks row={row} total={work.total_marks} />
                    )}
                  </div>
                )}
                <div className="mt-3 flex justify-end">
                  <Actions
                    row={row}
                    workId={work.id}
                    exam={exam}
                    closed={work.closed}
                    total={work.total_marks}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <Pager
        page={meta.current_page}
        lastPage={meta.last_page}
        href={listHref(base, filter, search)}
      />
    </div>
  );
}

function Submitted({ row }: { row: GradingRow }) {
  if (!row.result?.submitted_at) return <span className="text-muted">—</span>;
  return (
    <span className="text-ink">
      {formatDateTime(row.result.submitted_at)}
      {row.result.is_late && (
        <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 text-xs font-medium text-amber-800">
          Late
        </span>
      )}
    </span>
  );
}

function AnswerFile({ row }: { row: GradingRow }) {
  if (!row.result?.has_file) return <span className="text-muted">—</span>;
  return (
    <a
      href={`/api/account/results/${row.result.id}/file`}
      target="_blank"
      rel="noopener"
      className="inline-flex items-center gap-1 font-medium text-brand-purple hover:underline">
      <FileIcon className="size-4 shrink-0" />{" "}
      <span
        className="max-w-44 truncate"
        title={row.result.file_name ?? undefined}>
        {row.result.file_name ?? "Open file"}
      </span>
    </a>
  );
}

function Marks({ row, total }: { row: GradingRow; total: number }) {
  if (row.result?.marks === null || row.result?.marks === undefined)
    return <span className="text-muted">—</span>;
  return (
    <span className="block">
      <span className="font-semibold text-ink">{marks(row.result.marks)}</span>
      <span className="text-muted"> / {total}</span>
      {row.result.feedback && (
        <span className="mt-0.5 block text-xs text-muted wrap-anywhere">
          {row.result.feedback}
        </span>
      )}
    </span>
  );
}

function Status({
  row,
  closed,
  exam,
}: {
  row: GradingRow;
  closed: boolean;
  exam: boolean;
}) {
  const result = row.result;
  if (result?.status === "graded")
    return <StatusPill tone="green">Graded</StatusPill>;
  if (result?.status === "submitted")
    return <StatusPill tone="amber">To mark</StatusPill>;
  if (result?.status === "absent")
    return <StatusPill tone="red">Absent</StatusPill>;
  return (
    <StatusPill tone="grey">
      {closed ? (exam ? "No answer" : "Missed") : "Not yet"}
    </StatusPill>
  );
}

/** Who gave the marks (or the absent mark), and when: under the status in the table, under the name on a card. */
function GradedBy({ row: { result } }: { row: GradingRow }) {
  if (!result?.graded_by || !result.graded_at) return null;
  return (
    <p className="mt-1 text-xs text-muted">
      by {result.graded_by}, {shortDate(result.graded_at, false)}
    </p>
  );
}

function Actions({
  row,
  workId,
  exam,
  closed,
  total,
}: {
  row: GradingRow;
  workId: number;
  exam: boolean;
  closed: boolean;
  total: number;
}) {
  const result = row.result;
  if (result?.submitted_at) {
    return (
      <GradeButton
        resultId={result.id}
        student={row.name}
        total={total}
        marks={result.status === "graded" ? result.marks : null}
        feedback={result.feedback}
      />
    );
  }
  if (result?.status === "absent") {
    return (
      <ActionButton path={`results/${result.id}/absent`} method="DELETE">
        Undo absent
      </ActionButton>
    );
  }
  if (exam && closed && !result) {
    return (
      <ActionButton path={`exams/${workId}/absent/${row.enrollment_id}`}>
        Mark absent
      </ActionButton>
    );
  }
  return null;
}
