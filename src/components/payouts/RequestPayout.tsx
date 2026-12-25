"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormNote } from "@/components/settings/Card";
import { Button } from "@/components/ui/Button";
import { sendAccount } from "@/lib/account-client";
import { cn, taka } from "@/lib/format";
import type { PayoutSummary } from "@/types/payout";

/**
 * Ask for a payout: a round amount (a multiple of `step`, 100), at least the minimum, at most what they
 * can ask for now (their balance rounded down). Laravel checks it all again.
 */
export function RequestPayout({ summary }: { summary: PayoutSummary }) {
  const router = useRouter();
  const { step, minimum, max_request: max } = summary;
  const [amount, setAmount] = useState(String(max));
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  /** The same rules as Laravel, so mistakes show before sending. */
  const check = (value: string): string | null => {
    const n = Number(value);
    if (!value.trim() || !Number.isFinite(n)) return "Enter an amount.";
    if (n % step !== 0) return `Use a round figure: a multiple of ${taka(step)} (e.g. ${taka(500)}, ${taka(1200)}).`;
    if (n < minimum) return `The smallest payout is ${taka(minimum)}.`;
    if (n > max) return `You can ask for at most ${taka(max)} now.`;
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setNote(null);
    const problem = check(amount);
    setError(problem);
    if (problem) return;

    setBusy(true);
    const result = await sendAccount<{ message: string }>("payouts", "POST", { amount: Number(amount) });
    setBusy(false);
    if (!result.ok) {
      setError(result.errors.amount ?? null);
      setNote(result.errors.amount ? null : { ok: false, text: result.message });
      return;
    }
    router.refresh(); // the balance, the waiting request and the history come back from Laravel
  };

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="payout-amount" className="text-sm font-medium text-ink">
        Amount
      </label>
      {/* the amount and the button on one line (stacked on narrow phones) */}
      <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-muted">৳</span>
          <input
            id="payout-amount"
            type="number"
            inputMode="numeric"
            min={minimum}
            max={max}
            step={step}
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby="payout-amount-note"
            className={cn(
              "block h-12 w-full rounded-xl border pl-9 pr-4 text-lg font-semibold text-ink outline-none transition focus:ring-4",
              error ? "border-red-400 focus:border-red-500 focus:ring-red-500/10" : "border-line focus:border-brand focus:ring-brand/10",
            )}
          />
        </div>
        <Button type="submit" size="lg" disabled={busy} className="shrink-0">
          {busy ? "Sending…" : "Request payout"}
        </Button>
      </div>
      <p id="payout-amount-note" className={cn("mt-1.5 text-xs", error ? "text-red-600" : "text-muted")}>
        {error ?? `From ${taka(minimum)} up to ${taka(max)}.`}
      </p>
      <div className="mt-3">
        <FormNote note={note} />
      </div>
    </form>
  );
}
