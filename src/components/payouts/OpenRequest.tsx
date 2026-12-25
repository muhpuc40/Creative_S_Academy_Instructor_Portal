"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormNote } from "@/components/settings/Card";
import { Button } from "@/components/ui/Button";
import { ClockIcon } from "@/components/ui/Icons";
import { sendAccount } from "@/lib/account-client";
import { shortDate, taka } from "@/lib/format";
import type { PayoutRow } from "@/types/payout";

/** The request waiting for the admin. They can take it back until it's paid (the money goes back to the balance). */
export function OpenRequest({ payout }: { payout: PayoutRow }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const cancel = async () => {
    if (busy) return;
    setBusy(true);
    setNote(null);
    const result = await sendAccount<{ message: string }>(`payouts/${payout.id}/cancel`, "POST", {});
    setBusy(false);
    if (!result.ok) {
      setNote({ ok: false, text: result.errors.payout ?? result.message });
      setAsking(false);
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-3">
      {/* the request and its Cancel on one line (stacked on narrow phones) */}
      <div className="flex flex-col gap-3 rounded-xl bg-amber-50 p-4 sm:flex-row sm:items-center">
        <span className="hidden size-10 shrink-0 place-items-center rounded-full bg-white text-amber-700 sm:grid">
          <ClockIcon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-heading text-2xl font-bold text-ink">{taka(payout.amount)}</p>
          <p className="mt-0.5 text-sm text-amber-800">Requested{payout.requested_at && <> on {shortDate(payout.requested_at)}</>}.</p>
        </div>
        {asking ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-ink">Cancel it?</span>
            <Button size="sm" onClick={cancel} disabled={busy} className="bg-none bg-red-600 shadow-none">
              {busy ? "Cancelling…" : "Yes, cancel"}
            </Button>
            <Button size="sm" variant="white" onClick={() => setAsking(false)} disabled={busy}>
              Keep it
            </Button>
          </div>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setAsking(true)} className="self-start bg-white sm:self-auto">
            Cancel request
          </Button>
        )}
      </div>
      <p className="text-sm text-muted">You can ask for another payout once this one is paid, rejected or cancelled.</p>
      <FormNote note={note} />
    </div>
  );
}
