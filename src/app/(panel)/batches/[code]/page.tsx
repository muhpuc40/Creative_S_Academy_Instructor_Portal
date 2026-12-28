import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LoadError } from "@/components/panel/PageTitle";
import { formatDateTime, shortDate } from "@/lib/format";
import { getBatch } from "@/lib/instructor";

export const metadata: Metadata = { title: "Batch" };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Overview tab: what the batch is, the counts, and its next live class. */
export default async function BatchOverviewPage({ params }: PageProps<"/batches/[code]">) {
  const batch = await getBatch(decodeURIComponent((await params).code));
  if (batch === "missing") notFound();
  if (!batch) return <LoadError />;
  const { counts } = batch;

  const info: [string, string][] = [
    ["Course", batch.course ?? "—"],
    ["Code", batch.code],
    ["Main instructor", batch.main_instructor ?? "—"],
    ["Start date", batch.start_date ? shortDate(batch.start_date) : "—"],
    ["Approx. end date", batch.approx_end_date ? shortDate(batch.approx_end_date) : "—"],
    ["Your role", batch.lead ? "Main instructor" : "Guest instructor"],
  ];
  const stats = [
    { label: "Students", value: counts.students },
    { label: "Classes held", value: `${counts.classes_held}/${counts.classes}` },
    { label: "Your classes", value: counts.my_classes },
    { label: "To grade", value: counts.to_grade, hint: `${plural(counts.my_exams, "exam")} · ${plural(counts.my_assignments, "assignment")}` },
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <section className="rounded-2xl border border-line bg-white lg:col-span-2">
        <h3 className="border-b border-line px-5 py-4 font-semibold text-ink">Batch information</h3>
        <dl className="divide-y divide-line px-5">
          {info.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-medium text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-line bg-white p-4">
              <p className="text-sm text-muted">{stat.label}</p>
              <p className="mt-1 font-heading text-xl font-bold text-ink">{stat.value}</p>
              {stat.hint && <p className="mt-0.5 text-xs text-muted">{stat.hint}</p>}
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h3 className="font-semibold text-ink">Next live class</h3>
          {batch.next_class ? (
            <div className="mt-2 text-sm">
              <p className="font-medium text-ink">{batch.next_class.title ?? "Live class"}</p>
              <p className="text-muted">{formatDateTime(batch.next_class.starts_at)}</p>
              <p className="mt-1 text-muted">
                By {batch.next_class.instructor ?? "—"}
                {batch.next_class.mine && <span className="ml-1.5 rounded-full bg-soft px-1.5 text-xs font-medium text-brand-purple">You</span>}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted">No live class scheduled.</p>
          )}
        </section>
      </div>
    </div>
  );
}
