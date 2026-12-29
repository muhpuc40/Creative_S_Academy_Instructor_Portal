import type { Metadata } from "next";
import { Suspense } from "react";
import { EarningsTable } from "@/components/earnings/EarningsTable";
import { EmptyBox } from "@/components/panel/EmptyBox";
import { MoneyCards, MoneyPageSkeleton } from "@/components/panel/MoneyCards";
import { NotApproved } from "@/components/panel/NotApproved";
import { LoadError, PageTitle } from "@/components/panel/PageTitle";
import { Pager } from "@/components/panel/Pager";
import { getMe } from "@/lib/auth/session";
import { getEarnings } from "@/lib/instructor";
import { listUrl, readPage } from "@/lib/list";

export const metadata: Metadata = { title: "Earnings" };

/** What they earned: their share each time an admin settles a batch they teach. ?page= pages the list. */
export default async function EarningsPage({ searchParams }: PageProps<"/earnings">) {
  const page = readPage(await searchParams);

  return (
    <div className="space-y-6">
      <PageTitle title="Earnings Overview" subtitle="Your share of the batches you teach." />
      <Suspense key={page} fallback={<MoneyPageSkeleton />}>
        <EarningsView page={page} />
      </Suspense>
    </div>
  );
}

async function EarningsView({ page }: { page: number }) {
  const me = await getMe();
  if (!me) return <LoadError />;
  if (me.approval !== "approved") return <NotApproved approval={me.approval} what="earnings" />;

  const earnings = await getEarnings(page);
  if (!earnings) return <LoadError />;
  const { data, meta } = earnings;

  return (
    <>
      <MoneyCards money={{ ...earnings.summary, ...earnings.balance }} />
      {data.length === 0 ? (
        <EmptyBox title="No earnings yet" text="Your share shows up here when the payments of a batch you teach are settled." />
      ) : (
        <EarningsTable rows={data} />
      )}
      <Pager page={page} lastPage={meta.last_page} href={(n) => listUrl("/earnings", { page: n })} />
    </>
  );
}
