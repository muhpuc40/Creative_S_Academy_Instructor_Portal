import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BatchStatusPill } from "@/components/batches/Pills";
import { EmptyBox } from "@/components/panel/EmptyBox";
import { NotApproved } from "@/components/panel/NotApproved";
import { LoadError, PageTitle } from "@/components/panel/PageTitle";
import { getMe } from "@/lib/auth/session";
import { shortDate } from "@/lib/format";
import { getBatches } from "@/lib/instructor";
import type { BatchList, BatchListItem } from "@/types/batch";

export const metadata: Metadata = { title: "Batches Overview" };

/** The batches they lead, teach a class in, or grade an exam or assignment in. */
export default function BatchesPage() {
  return (
    <div className="space-y-6">
      <PageTitle
        title="Batches Overview"
        subtitle="Batches you lead, teach in or grade in."
      />
      <Suspense fallback={<Loading />}>
        <Batches />
      </Suspense>
    </div>
  );
}

async function Batches() {
  const me = await getMe();
  if (!me) return <LoadError />;
  if (me.approval !== "approved")
    return <NotApproved approval={me.approval} what="batches" />;

  const list = await getBatches();
  if (!list || list === "missing") return <LoadError />;
  if (list.data.length === 0)
    return (
      <EmptyBox
        title="No batches yet"
        text="An admin assigns you to batches. They show up here once you are."
      />
    );

  return (
    <>
      <Summary summary={list.summary} />
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.data.map((batch) => (
          <li key={batch.code}>
            <Card batch={batch} />
          </li>
        ))}
      </ul>
    </>
  );
}

function Summary({ summary }: { summary: BatchList["summary"] }) {
  const cards = [
    {
      label: "Batches",
      value: summary.batches,
      hint: `${summary.running} running`,
    },
    { label: "Students", value: summary.students, hint: "in your batches" },
    {
      label: "Classes taught",
      value: summary.taught,
      hint: "recorded + live held",
    },
    {
      label: "Attendance",
      value: summary.attendance === null ? "—" : `${summary.attendance}%`,
      hint: "in your live classes",
    },
    { label: "To grade", value: summary.to_grade, hint: "answers waiting" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-line bg-white p-4 first:col-span-2 sm:first:col-span-1">
          <p className="text-sm text-muted">{card.label}</p>
          <p className="mt-1 font-heading text-lg font-bold text-ink sm:text-xl xl:text-2xl">
            {card.value}
          </p>
          <p className="mt-0.5 text-xs text-muted">{card.hint}</p>
        </div>
      ))}
    </div>
  );
}

function Card({ batch }: { batch: BatchListItem }) {
  const dates = [
    batch.start_date && shortDate(batch.start_date),
    batch.approx_end_date && shortDate(batch.approx_end_date),
  ]
    .filter(Boolean)
    .join(" – ");

  return (
    <Link
      href={`/batches/${encodeURIComponent(batch.code)}`}
      className="block h-full rounded-2xl border border-line bg-white p-5 transition hover:border-brand-purple/40 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {batch.code}
          </p>
          <h3 className="mt-0.5 font-semibold text-ink">{batch.name}</h3>
          {batch.course && <p className="text-sm text-muted">{batch.course}</p>}
        </div>
        <BatchStatusPill status={batch.status} />
      </div>
      <p className="mt-3 text-xs text-muted">
        {dates || "No dates yet"} ·{" "}
        {batch.lead ? "Main instructor" : "Guest instructor"}
      </p>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        <Stat label="Students" value={batch.students} />
        <Stat label="Classes" value={batch.classes} />
        <Stat
          label="Attendance"
          value={batch.attendance === null ? "—" : `${batch.attendance}%`}
        />
      </dl>
      {batch.to_grade > 0 && (
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          {batch.to_grade} {batch.to_grade === 1 ? "answer" : "answers"} waiting
          for your marks
        </p>
      )}
    </Link>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl bg-soft/60 px-2 py-2">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="font-semibold text-ink">{value}</dd>
    </div>
  );
}

function Loading() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-52 animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
    </div>
  );
}
