import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GradingView } from "@/components/grading/GradingView";
import { readListParams } from "@/components/grading/ListControls";
import { NotApproved } from "@/components/panel/NotApproved";
import { ListSkeleton, LoadError } from "@/components/panel/PageTitle";
import { getMe } from "@/lib/auth/session";
import { getAssignmentGrading } from "@/lib/instructor";

export const metadata: Metadata = { title: "Grade assignment" };

const FILTERS = ["all", "to_mark", "graded", "missing"];

/** /assignments/{id}: grading an assignment the admin gave them (?filter=, ?search= by name, ?page=). Anyone else's is a 404. */
export default async function AssignmentGradingPage({ params, searchParams }: PageProps<"/assignments/[id]">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const { filter, search, page } = readListParams(await searchParams, FILTERS);

  return (
    <Suspense key={`${filter}-${search}-${page}`} fallback={<ListSkeleton rows={3} />}>
      <Grading id={id} filter={filter} search={search} page={page} />
    </Suspense>
  );
}

async function Grading({ id, filter, search, page }: { id: string; filter: string; search: string; page: number }) {
  const me = await getMe();
  if (!me) return <LoadError />;
  if (me.approval !== "approved") return <NotApproved approval={me.approval} what="batches" />;

  const data = await getAssignmentGrading(id, filter, search, page);
  if (data === "missing") notFound();
  if (!data) return <LoadError />;
  return <GradingView page={data} filter={filter} search={search} />;
}
