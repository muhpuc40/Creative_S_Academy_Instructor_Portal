import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExamStatusPill } from "@/components/batches/Pills";
import { EmptyBox } from "@/components/panel/EmptyBox";
import { LoadError } from "@/components/panel/PageTitle";
import { buttonClasses } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/format";
import { getBatchExams } from "@/lib/instructor";
import type { ExamRow } from "@/types/batch";

export const metadata: Metadata = { title: "Exams" };

/** Exams tab: only the exams the admin gave them to grade. */
export default async function BatchExamsPage({
  params,
}: PageProps<"/batches/[code]/exams">) {
  const exams = await getBatchExams(decodeURIComponent((await params).code));
  if (exams === "missing") notFound();
  if (!exams) return <LoadError />;
  if (exams.data.length === 0)
    return (
      <EmptyBox
        title="No exams to grade"
        text="When an admin gives you an exam of this batch to grade, it shows up here."
      />
    );

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Open an exam to review answers and give marks. The admin publishes the
        results.
      </p>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {exams.data.map((exam) => (
          <li
            key={exam.id}
            className="flex flex-col rounded-2xl border border-line bg-white p-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <Link
                href={`/exams/${exam.id}`}
                className="min-w-0 font-semibold text-ink hover:text-brand-purple">
                {exam.title}
              </Link>
              <ExamStatusPill status={exam.status} />
            </div>
            <p className="text-xs text-muted">{exam.module ?? "—"}</p>
            <p className="mt-2 text-ink">
              {formatDateTime(exam.starts_at)} · {exam.duration_minutes} min
            </p>
            <p className="text-ink">
              Pass {exam.pass_marks} of {exam.total_marks} · Result{" "}
              {exam.result_published ? "published" : "hidden"}
            </p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
              <Answers exam={exam} />
              <GradeLink exam={exam} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Opens the exam's answers page (grade, absent). */
function GradeLink({ exam }: { exam: ExamRow }) {
  return (
    <Link
      href={`/exams/${exam.id}`}
      className={
        exam.unmarked > 0
          ? buttonClasses("primary", "sm", "h-8 px-3 text-xs")
          : "inline-flex h-8 items-center rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink hover:bg-soft"
      }>
      {exam.unmarked > 0 ? "Grade" : "Answers"}
    </Link>
  );
}

function Answers({ exam }: { exam: ExamRow }) {
  return (
    <span className="text-ink">
      {exam.answers} {exam.answers === 1 ? "answer" : "answers"}
      {exam.unmarked > 0 && (
        <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 text-xs font-medium text-amber-800">
          {exam.unmarked} to grade
        </span>
      )}
    </span>
  );
}
