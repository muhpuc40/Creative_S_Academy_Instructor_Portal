import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyBox } from "@/components/batches/Pills";
import { LoadError } from "@/components/panel/PageTitle";
import { Pager } from "@/components/panel/Pager";
import { cn, formatDateTime, shortDate, taka } from "@/lib/format";
import { getBatchFund, getBatchFundPayments } from "@/lib/instructor";
import type { Fund, FundPaymentPage } from "@/types/batch";

export const metadata: Metadata = { title: "Instructor fund" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
const percent = (value: number) => `${Number(value.toFixed(2))}%`;

/**
 * Instructor fund tab: the same as the admin's batch page, so every teacher of the batch sees how the fund fills up
 * and how it's shared. 4 cards, every settlement (each instructor's share), and the payments into the fund.
 */
export default async function BatchFundPage({ params, searchParams }: PageProps<"/batches/[code]/fund">) {
  const code = decodeURIComponent((await params).code);
  const page = Math.max(1, Number.parseInt(one((await searchParams).page) || "1", 10) || 1);
  const [fund, payments] = await Promise.all([getBatchFund(code), getBatchFundPayments(code, page)]);
  if (fund === "missing" || payments === "missing") notFound();
  if (!fund || !payments) return <LoadError />;
  const base = `/batches/${encodeURIComponent(code)}/fund`;

  return (
    <div className="space-y-6">
      <Cards cards={fund.cards} />
      <Settlements settlements={fund.settlements} />
      <Payments payments={payments} />
      <Pager page={page} lastPage={payments.meta.last_page} href={(n) => (n > 1 ? `${base}?page=${n}` : base)} />
    </div>
  );
}

function Cards({ cards }: { cards: Fund["cards"] }) {
  const items = [
    { label: "Received", value: cards.received, hint: `${cards.payments} ${cards.payments === 1 ? "payment" : "payments"}` },
    { label: "Ready to share", value: cards.ready, hint: "not settled yet" },
    { label: "Shared", value: cards.settled, hint: "given to instructors" },
    { label: "On hold", value: cards.on_hold, hint: "shared, not available yet" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {items.map((card) => (
        <div key={card.label} className="rounded-2xl border border-line bg-white p-4">
          <p className="text-sm text-muted">{card.label}</p>
          <p className="mt-1 font-heading text-lg font-bold text-ink wrap-anywhere sm:text-xl xl:text-2xl">{taka(card.value)}</p>
          <p className="mt-0.5 text-xs text-muted">{card.hint}</p>
        </div>
      ))}
    </div>
  );
}

function Settlements({ settlements }: { settlements: Fund["settlements"] }) {
  return (
    <section className="space-y-3">
      <h3 className="font-semibold text-ink">Settlements</h3>
      {settlements.length === 0 ? (
        <EmptyBox title="Nothing shared yet" text="Each time the admin shares the fund, it shows up here." />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white lg:block">
            <table className="w-full text-left text-sm">
              <thead className="whitespace-nowrap bg-soft/60 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Instructors</th>
                  <th className="px-4 py-3 font-medium">Note</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {settlements.map((settlement, i) => (
                  <tr key={i} className="align-top">
                    <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDateTime(settlement.date)}</td>
                    <td className="px-4 py-3">
                      <Shares shares={settlement.shares} />
                    </td>
                    <td className="min-w-40 px-4 py-3 text-ink wrap-anywhere">{settlement.note ?? "—"}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-ink">{taka(settlement.total)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted">{settlement.settled_by ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 lg:hidden">
            {settlements.map((settlement, i) => (
              <li key={i} className="rounded-2xl border border-line bg-white p-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-muted">{formatDateTime(settlement.date)}</p>
                  <p className="shrink-0 font-semibold text-ink">{taka(settlement.total)}</p>
                </div>
                <div className="mt-2">
                  <Shares shares={settlement.shares} />
                </div>
                {settlement.note && <p className="mt-2 text-ink wrap-anywhere">Note: {settlement.note}</p>}
                <p className="mt-1 text-xs text-muted">By {settlement.settled_by ?? "—"}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Shares({ shares }: { shares: Fund["settlements"][number]["shares"] }) {
  return (
    <ul className="space-y-1">
      {shares.map((share, i) => (
        <li key={i} className={cn("flex flex-wrap items-baseline gap-x-2", share.mine && "font-medium")}>
          <span className="text-ink">{share.instructor}</span>
          {share.mine && <span className="rounded-full bg-soft px-1.5 text-xs font-medium text-brand-purple">You</span>}
          <span className="text-ink">{taka(share.amount)}</span>
          <span className="text-xs text-muted">
            {share.recorded} rec · {share.live} live
          </span>
          {share.status === "on_hold" && share.available_at && <span className="text-xs text-sky-700">On hold until {shortDate(share.available_at)}</span>}
        </li>
      ))}
    </ul>
  );
}

function Payments({ payments }: { payments: FundPaymentPage }) {
  return (
    <section className="space-y-3">
      <h3 className="font-semibold text-ink">Payments into the fund</h3>
      {payments.data.length === 0 ? (
        <EmptyBox title="No payments yet" text="Each verified payment of this batch adds the instructors' share here." />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white lg:block">
            <table className="w-full text-left text-sm">
              <thead className="whitespace-nowrap bg-soft/60 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Paid on</th>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 text-right font-medium">Payment</th>
                  <th className="px-4 py-3 text-right font-medium">To fund</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {payments.data.map((payment, i) => (
                  <tr key={i}>
                    <td className="whitespace-nowrap px-4 py-3 text-muted">{shortDate(payment.paid_on)}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-ink">{payment.order_no ?? "—"}</td>
                    <td className="px-4 py-3 text-ink">{payment.student ?? <span className="text-muted">Deleted account</span>}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-muted">
                      {taka(payment.payment)}
                      {payment.installment && <span className="block text-xs">{payment.installment}</span>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <span className="font-medium text-ink">{taka(payment.amount)}</span>
                      <span className="block text-xs text-muted">{percent(payment.rate_percent)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 lg:hidden">
            {payments.data.map((payment, i) => (
              <li key={i} className="rounded-2xl border border-line bg-white p-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 font-semibold text-ink">{payment.student ?? "Deleted account"}</p>
                  <p className="shrink-0 font-semibold text-ink">{taka(payment.amount)}</p>
                </div>
                <p className="text-xs text-muted">
                  {payment.order_no ?? "—"} · {shortDate(payment.paid_on)}
                </p>
                <p className="mt-1 text-muted">
                  Paid {taka(payment.payment)}
                  {payment.installment && ` (${payment.installment})`} · {percent(payment.rate_percent)} to the fund
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
