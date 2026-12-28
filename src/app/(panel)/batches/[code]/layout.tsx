import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BatchTabs } from "@/components/batches/BatchTabs";
import { BatchStatusPill } from "@/components/batches/Pills";
import { DetailHeader } from "@/components/panel/DetailHeader";
import { NotApproved } from "@/components/panel/NotApproved";
import { LoadError } from "@/components/panel/PageTitle";
import { getMe } from "@/lib/auth/session";
import { getBatch } from "@/lib/instructor";

/**
 * /batches/{code}/... : one of their batches. The header and the tabs (Overview, Class schedule, Exams, Assignments,
 * Students, Instructor fund) stay; each tab is its own page. Someone else's batch is a 404.
 */
export default function BatchLayout({
  params,
  children,
}: LayoutProps<"/batches/[code]">) {
  return (
    <div className="space-y-6">
      <Suspense
        fallback={
          <div
            className="h-28 animate-pulse rounded-2xl bg-white"
            aria-hidden
          />
        }>
        <Header params={params}>{children}</Header>
      </Suspense>
    </div>
  );
}

async function Header({
  params,
  children,
}: {
  params: LayoutProps<"/batches/[code]">["params"];
  children: React.ReactNode;
}) {
  const { code } = await params;
  const me = await getMe();
  if (!me) return <LoadError />;
  if (me.approval !== "approved")
    return <NotApproved approval={me.approval} what="batches" />;

  const batch = await getBatch(decodeURIComponent(code));
  if (batch === "missing") notFound();
  if (!batch) return <LoadError />;

  return (
    <>
      <DetailHeader
        title={`${batch.name} · ${batch.code}`}
        badges={<BatchStatusPill status={batch.status} />}
        description={`${batch.course ?? "—"} · ${batch.lead ? "Main instructor" : "Guest instructor"}`}
        backHref="/batches"
      />
      <BatchTabs
        code={batch.code}
        counts={{
          classes: batch.counts.classes,
          exams: batch.counts.my_exams,
          assignments: batch.counts.my_assignments,
          students: batch.counts.students,
        }}
      />
      {children}
    </>
  );
}
