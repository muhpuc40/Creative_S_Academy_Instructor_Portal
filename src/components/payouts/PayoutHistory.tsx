import { StatusPill } from "@/components/panel/StatusPill";
import { shortDate, taka } from "@/lib/format";
import type { PayoutRow, PayoutStatus } from "@/types/payout";

const STATUS: Record<PayoutStatus, { tone: "amber" | "green" | "red" | "grey"; label: string }> = {
  requested: { tone: "amber", label: "Waiting" },
  paid: { tone: "green", label: "Paid" },
  rejected: { tone: "red", label: "Rejected" },
  cancelled: { tone: "grey", label: "Cancelled" },
};

/** The day it was paid, rejected or cancelled. */
const closedAt = (row: PayoutRow) => row.paid_at ?? row.rejected_at ?? row.cancelled_at;
const day = (value: string | null) => (value ? shortDate(value) : "—");

/** Every request, newest first: a table on wide screens, cards on phones. */
export function PayoutHistory({ rows }: { rows: PayoutRow[] }) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white lg:block">
        <table className="w-full text-left text-sm">
          <thead className="whitespace-nowrap bg-soft/60 text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Requested</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Closed</th>
              <th className="px-4 py-3 font-medium">Sent to</th>
              <th className="px-4 py-3 font-medium">TrxID</th>
              <th className="px-4 py-3 font-medium">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{day(row.requested_at)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-ink">{taka(row.amount)}</td>
                <td className="px-4 py-3">
                  <StatusPill tone={STATUS[row.status].tone}>{STATUS[row.status].label}</StatusPill>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{day(closedAt(row))}</td>
                <td className="whitespace-nowrap px-4 py-3 text-ink">
                  {row.sent_to ? (
                    <>
                      {row.sent_to.account}
                      <span className="block text-xs text-muted">{row.sent_to.provider}</span>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-ink">{row.trx_id ?? "—"}</td>
                <td className="min-w-40 px-4 py-3 text-ink wrap-anywhere">{row.reject_reason ?? row.note ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 lg:hidden">
        {rows.map((row) => (
          <li key={row.id} className="rounded-2xl border border-line bg-white p-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="font-semibold text-ink">{taka(row.amount)}</p>
              <StatusPill tone={STATUS[row.status].tone}>{STATUS[row.status].label}</StatusPill>
            </div>
            <dl className="mt-2 grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 gap-y-1">
              <Fact label="Requested" value={day(row.requested_at)} />
              {closedAt(row) && <Fact label={STATUS[row.status].label} value={day(closedAt(row))} />}
              {row.sent_to && <Fact label="Sent to" value={[row.sent_to.provider, row.sent_to.account].filter(Boolean).join(" ")} />}
              {row.trx_id && <Fact label="TrxID" value={row.trx_id} />}
              {row.reject_reason && <Fact label="Reason" value={row.reject_reason} />}
              {row.note && <Fact label="Note" value={row.note} />}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink wrap-anywhere">{value}</dd>
    </>
  );
}
