import { taka } from "@/lib/format";

const GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5";

/** All time: what they earned, and where that money is now. The same five cards on Earnings and Payouts. */
export function MoneyCards({
  money,
}: {
  money: { earned: number; batches: number; on_hold: number; available: number; requested: number; paid: number };
}) {
  const cards = [
    { label: "Total earned", value: money.earned, hint: `from ${money.batches} ${money.batches === 1 ? "batch" : "batches"}` },
    { label: "On hold", value: money.on_hold, hint: "not available yet" },
    { label: "Available", value: money.available, hint: "you can ask for it" },
    { label: "In payout request", value: money.requested, hint: "waiting to be sent" },
    { label: "Paid to you", value: money.paid, hint: "already sent" },
  ];

  return (
    <div className={GRID}>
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

/** Both pages while they load: the cards and a list. */
export function MoneyPageSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className={GRID}>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-white first:col-span-2 sm:first:col-span-1" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl bg-white" />
    </div>
  );
}
