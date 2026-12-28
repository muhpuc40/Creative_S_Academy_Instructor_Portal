import type { Metadata } from "next";
import { Suspense } from "react";
import { EarningsTable } from "@/components/earnings/EarningsTable";
import { MoneyCards, MoneyPageSkeleton } from "@/components/panel/MoneyCards";
import { NotApproved } from "@/components/panel/NotApproved";
import { LoadError, PageTitle } from "@/components/panel/PageTitle";
import { Pager } from "@/components/panel/Pager";
import { getMe } from "@/lib/auth/session";
import { getEarnings } from "@/lib/instructor";

export const metadata: Metadata = { title: "Earnings" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** What they earned: their share each time an admin settles a batch they teach. ?page= pages the list. */
export default async function EarningsPage({ searchParams }: Props) {
  const raw = (await searchParams).page;
  const page = Math.max(1, Number.parseInt(Array.isArray(raw) ? raw[0] : (raw ?? "1"), 10) || 1);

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
        <section className="rounded-2xl border border-dashed border-line bg-white p-8 text-center">
          <h3 className="font-semibold text-ink">No earnings yet</h3>
          <p className="mt-1 text-sm text-muted">Your share shows up here when the payments of a batch you teach are settled.</p>
        </section>
      ) : (
        <EarningsTable rows={data} />
      )}
      <Pager page={page} lastPage={meta.last_page} href={(n) => (n > 1 ? `/earnings?page=${n}` : "/earnings")} />
    </>
  );
}
