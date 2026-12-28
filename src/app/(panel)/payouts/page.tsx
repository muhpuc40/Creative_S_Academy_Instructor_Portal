import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MoneyCards, MoneyPageSkeleton } from "@/components/panel/MoneyCards";
import { NotApproved } from "@/components/panel/NotApproved";
import { LoadError, PageTitle } from "@/components/panel/PageTitle";
import { Pager } from "@/components/panel/Pager";
import { OpenRequest } from "@/components/payouts/OpenRequest";
import { PayoutHistory } from "@/components/payouts/PayoutHistory";
import { RequestPayout } from "@/components/payouts/RequestPayout";
import { Card } from "@/components/settings/Card";
import { LinkButton } from "@/components/ui/Button";
import { getPayouts } from "@/lib/instructor";
import { getMe } from "@/lib/auth/session";
import { taka } from "@/lib/format";
import type { PaymentDetails, Payouts } from "@/types/payout";

export const metadata: Metadata = { title: "Payouts" };

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Ask for a payout from the balance (a round amount), cancel a waiting request, and every request so far. ?page= pages the history. */
export default async function PayoutsPage({ searchParams }: Props) {
  const raw = (await searchParams).page;
  const page = Math.max(
    1,
    Number.parseInt(Array.isArray(raw) ? raw[0] : (raw ?? "1"), 10) || 1,
  );

  return (
    <div className="space-y-6">
      <PageTitle
        title="Payout Overview"
        subtitle="Ask for your money, and see everything we've sent you."
      />
      <Suspense key={page} fallback={<MoneyPageSkeleton />}>
        <PayoutsView page={page} />
      </Suspense>
    </div>
  );
}

async function PayoutsView({ page }: { page: number }) {
  const me = await getMe();
  if (!me) return <LoadError />;
  if (me.approval !== "approved")
    return <NotApproved approval={me.approval} what="payouts" />;

  const payouts = await getPayouts(page);
  if (!payouts) return <LoadError />;
  const { summary, payment_details: details, data, meta } = payouts;
  // The waiting request is always their newest (only one can be open), so it's on page 1:
  // on a later page, fetch page 1 for it so the top card looks the same on every page.
  const open = summary.open_request
    ? (data.find((row) => row.id === summary.open_request) ??
      (page > 1
        ? (await getPayouts(1))?.data.find(
            (row) => row.id === summary.open_request,
          )
        : undefined))
    : undefined;

  return (
    <>
      <MoneyCards money={summary} />

      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <Card
          title={open ? "Your payout request" : "Request a payout"}
          subtitle={
            open
              ? undefined
              : `Payouts are in multiples of ${taka(summary.step)}.`
          }>
          <RequestArea payouts={payouts} open={open} />
        </Card>

        <Card title="Send to" subtitle="Where we send your payouts.">
          <SendTo details={details} />
        </Card>
      </div>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-ink">Your requests</h3>
        {data.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm text-muted">
            No payout requests yet.
          </p>
        ) : (
          <PayoutHistory rows={data} />
        )}
        <Pager
          page={page}
          lastPage={meta.last_page}
          href={(n) => (n > 1 ? `/payouts?page=${n}` : "/payouts")}
        />
      </section>
    </>
  );
}

/** The form, the waiting request, or why they can't ask yet. */
function RequestArea({
  payouts,
  open,
}: {
  payouts: Payouts;
  open: Payouts["data"][number] | undefined;
}) {
  const { summary } = payouts;
  if (open) return <OpenRequest payout={open} />;
  if (summary.can_request) return <RequestPayout summary={summary} />;

  return (
    <div className="space-y-4">
      <p className="rounded-xl bg-soft px-4 py-3 text-sm text-ink">
        {summary.reason_text}
      </p>
      {summary.reason === "no_payment_details" && (
        <LinkButton href="/profile" size="sm">
          Complete profile
        </LinkButton>
      )}
      {summary.reason === "below_minimum" && (
        <p className="text-sm text-muted">
          You&apos;ve {taka(summary.available)} available. Your share is added
          when batch payments are settled.
        </p>
      )}
    </div>
  );
}

function SendTo({ details }: { details: PaymentDetails }) {
  if (!details.complete) {
    return (
      <div className="space-y-3 text-sm">
        <p className="text-muted">No payment details yet.</p>
        <LinkButton href="/profile" size="sm" variant="outline">
          Add them in Profile
        </LinkButton>
      </div>
    );
  }

  const bank = details.payout_method === "bank";
  return (
    <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 text-sm">
      <dt className="text-muted">{bank ? "Bank" : "Mobile banking"}</dt>
      <dd className="font-medium text-ink">{details.payout_provider}</dd>
      {bank && (
        <>
          <dt className="text-muted">Branch</dt>
          <dd className="text-ink">{details.payout_branch}</dd>
        </>
      )}
      <dt className="text-muted">{bank ? "Account number" : "Number"}</dt>
      <dd className="text-ink">{details.payout_account}</dd>
      <dt className="text-muted">{bank ? "Account holder" : "Account name"}</dt>
      <dd className="text-ink">{details.payout_account_name}</dd>
    </dl>
  );
}
