import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AssignmentStatusPill } from "@/components/batches/Pills";
import { EmptyBox } from "@/components/panel/EmptyBox";
import { LoadError } from "@/components/panel/PageTitle";
import { buttonClasses } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/format";
import { getBatchAssignments } from "@/lib/instructor";
import type { AssignmentRow } from "@/types/batch";

export const metadata: Metadata = { title: "Assignments" };

/** Assignments tab: only the assignments the admin gave them to grade. */
export default async function BatchAssignmentsPage({ params }: PageProps<"/batches/[code]/assignments">) {
  const assignments = await getBatchAssignments(decodeURIComponent((await params).code));
  if (assignments === "missing") notFound();
  if (!assignments) return <LoadError />;
  if (assignments.data.length === 0) {
    return <EmptyBox title="No assignments to grade" text="When an admin gives you an assignment of this batch to grade, it shows up here." />;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Open an assignment to review submissions and give marks.</p>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {assignments.data.map((assignment) => (
          <li key={assignment.id} className="flex flex-col rounded-2xl border border-line bg-white p-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <Link href={`/assignments/${assignment.id}`} className="min-w-0 font-semibold text-ink hover:text-brand-purple">
                {assignment.title}
              </Link>
              <AssignmentStatusPill status={assignment.status} />
            </div>
            <p className="text-xs text-muted">{assignment.module ?? "—"}</p>
            <p className="mt-2 text-ink">Due {formatDateTime(assignment.due_at)}</p>
            <p className="text-ink">
              {assignment.total_marks} marks · Late {assignment.allow_late ? "allowed" : "not allowed"}
            </p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
              <Submissions assignment={assignment} />
              <GradeLink assignment={assignment} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Opens the assignment's submissions page (grade). */
function GradeLink({ assignment }: { assignment: AssignmentRow }) {
  return (
    <Link
      href={`/assignments/${assignment.id}`}
      className={assignment.unmarked > 0 ? buttonClasses("primary", "sm", "h-8 px-3 text-xs") : "inline-flex h-8 items-center rounded-lg border border-line bg-white px-3 text-xs font-medium text-ink hover:bg-soft"}
    >
      {assignment.unmarked > 0 ? "Grade" : "Submissions"}
    </Link>
  );
}

function Submissions({ assignment }: { assignment: AssignmentRow }) {
  return (
    <span className="text-ink">
      {assignment.submissions} {assignment.submissions === 1 ? "submission" : "submissions"}
      {assignment.unmarked > 0 && <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 text-xs font-medium text-amber-800">{assignment.unmarked} to grade</span>}
    </span>
  );
}
