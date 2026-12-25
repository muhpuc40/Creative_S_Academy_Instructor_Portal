import type { Metadata } from "next";
import { Suspense } from "react";
import { EarningsTable } from "@/components/earnings/EarningsTable";
import { NotApproved } from "@/components/panel/NotApproved";
import { LoadError, PageTitle } from "@/components/panel/PageTitle";
import { Pager } from "@/components/panel/Pager";
import { getMe } from "@/lib/auth/session";
import { taka } from "@/lib/format";
import { getEarnings } from "@/lib/instructor";
import type { Earnings } from "@/types/earning";

export const metadata: Metadata = { title: "Earnings" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** What they earned: their share each time an admin settles a batch they teach. ?page= pages the list. */
export default async function EarningsPage({ searchParams }: Props) {
  const raw = (await searchParams).page;
  const page = Math.max(1, Number.parseInt(Array.isArray(raw) ? raw[0] : (raw ?? "1"), 10) || 1);

  return (
    <div className="space-y-6">
      <PageTitle title="Earnings Overview" subtitle="Your share of the batches you teach." />
      <Suspense key={page} fallback={<Loading />}>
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
      <Cards earnings={earnings} />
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

/** All time: what they earned, and where that money is now. */
function Cards({ earnings: { summary, balance } }: { earnings: Earnings }) {
  const cards = [
    { label: "Total earned", value: summary.earned, hint: `from ${summary.batches} ${summary.batches === 1 ? "batch" : "batches"}` },
    { label: "On hold", value: balance.on_hold, hint: "not available yet" },
    { label: "Available", value: balance.available, hint: "you can ask for it" },
    { label: "In payout request", value: balance.requested, hint: "waiting to be sent" },
    { label: "Paid to you", value: balance.paid, hint: "already sent" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl border border-line bg-white p-4 first:col-span-2 sm:first:col-span-1">
          <p className="text-sm text-muted">{card.label}</p>
          <p className="mt-1 font-heading text-lg font-bold text-ink wrap-anywhere sm:text-xl xl:text-2xl">{taka(card.value)}</p>
          <p className="mt-0.5 text-xs text-muted">{card.hint}</p>
        </div>
      ))}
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
      <div className="h-72 animate-pulse rounded-2xl bg-white" />
    </div>
  );
}
