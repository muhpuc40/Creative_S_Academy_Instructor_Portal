import { StatusPill } from "@/components/panel/StatusPill";
import type { AssignmentRow, BatchStatus, ClassStatus, ExamRow } from "@/types/batch";

const BATCH = { running: ["green", "Running"], upcoming: ["blue", "Upcoming"], completed: ["grey", "Completed"], cancelled: ["red", "Cancelled"] } as const;
const CLASS = { scheduled: ["blue", "Scheduled"], held: ["green", "Held"], cancelled: ["red", "Cancelled"], rescheduled: ["amber", "Rescheduled"] } as const;
const EXAM = { scheduled: ["blue", "Scheduled"], running: ["amber", "Running"], finished: ["green", "Finished"], cancelled: ["red", "Cancelled"] } as const;
const ASSIGNMENT = { draft: ["grey", "Draft"], published: ["green", "Published"], closed: ["purple", "Closed"] } as const;

export function BatchStatusPill({ status }: { status: BatchStatus }) {
  const [tone, label] = BATCH[status] ?? ["grey", status];
  return <StatusPill tone={tone}>{label}</StatusPill>;
}

export function ClassStatusPill({ status }: { status: ClassStatus }) {
  const [tone, label] = CLASS[status] ?? ["grey", status];
  return <StatusPill tone={tone}>{label}</StatusPill>;
}

export function ExamStatusPill({ status }: { status: ExamRow["status"] }) {
  const [tone, label] = EXAM[status] ?? ["grey", status];
  return <StatusPill tone={tone}>{label}</StatusPill>;
}

export function AssignmentStatusPill({ status }: { status: AssignmentRow["status"] }) {
  const [tone, label] = ASSIGNMENT[status] ?? ["grey", status];
  return <StatusPill tone={tone}>{label}</StatusPill>;
}

/** "Meet", "Zoom", ... */
export function platformName(platform: string | null): string | null {
  if (!platform) return null;
  return ({ meet: "Google Meet", zoom: "Zoom", discord: "Discord", other: "Other" } as Record<string, string>)[platform] ?? platform;
}

/** A dashed box for an empty list. */
export function EmptyBox({ title, text }: { title: string; text?: string }) {
  return (
    <section className="rounded-2xl border border-dashed border-line bg-white p-8 text-center">
      <h3 className="font-semibold text-ink">{title}</h3>
      {text && <p className="mt-1 text-sm text-muted">{text}</p>}
    </section>
  );
}
