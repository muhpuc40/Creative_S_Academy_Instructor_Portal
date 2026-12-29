import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClassTable } from "@/components/batches/ClassTable";
import { EmptyBox } from "@/components/panel/EmptyBox";
import { LoadError } from "@/components/panel/PageTitle";
import { getBatchClasses } from "@/lib/instructor";

export const metadata: Metadata = { title: "Class schedule" };

/** Class schedule tab: every class of the batch; their own get Start class and attendance. */
export default async function BatchClassesPage({
  params,
}: PageProps<"/batches/[code]/classes">) {
  const classes = await getBatchClasses(
    decodeURIComponent((await params).code),
  );
  if (classes === "missing") notFound();
  if (!classes) return <LoadError />;
  if (classes.data.length === 0)
    return (
      <EmptyBox
        title="No classes yet"
        text="The admin adds the batch's classes here."
      />
    );

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        All classes scheduled for this batch are listed here.
      </p>
      <ClassTable rows={classes.data} />
    </div>
  );
}
