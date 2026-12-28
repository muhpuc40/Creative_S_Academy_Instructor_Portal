"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { CloseIcon } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";
import { useOverlay } from "@/hooks/useOverlay";
import { sendAccount } from "@/lib/account-client";
import { cn } from "@/lib/format";

/**
 * Grade / Edit marks: a dialog with marks (0 to the total, 2 decimals) and optional feedback. Laravel checks it again
 * and tells the student (an assignment at once; an exam once the admin publishes the result).
 */
export function GradeButton({
  resultId,
  student,
  total,
  marks,
  feedback,
}: {
  resultId: number;
  student: string;
  total: number;
  marks: number | null;
  feedback: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(marks === null ? "" : String(marks));
  const [text, setText] = useState(feedback ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useOverlay(open, close);

  const show = () => {
    setValue(marks === null ? "" : String(marks));
    setText(feedback ?? "");
    setError(null);
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(value);
    if (!value.trim() || !Number.isFinite(n) || n < 0 || n > total) {
      setError(`Enter marks from 0 to ${total}.`);
      return;
    }
    setBusy(true);
    const result = await sendAccount<{ message: string }>(`results/${resultId}/grade`, "PATCH", { marks: n, feedback: text.trim() || null });
    setBusy(false);
    if (!result.ok) {
      setError(result.errors.marks ?? result.errors.feedback ?? result.message);
      return;
    }
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <button
        type="button"
        onClick={show}
        className={cn(
          "inline-flex h-8 items-center whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition",
          marks === null ? "bg-brand-gradient text-white hover:opacity-95" : "border border-line bg-white text-ink hover:bg-soft",
        )}
      >
        {marks === null ? "Grade" : "Edit marks"}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-ink/40 p-0 sm:place-items-center sm:p-4" onClick={close}>
          <form
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`grade-${resultId}`}
            className="w-full max-w-md rounded-t-2xl bg-white p-5 text-left shadow-xl sm:rounded-2xl"
            noValidate
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id={`grade-${resultId}`} className="font-semibold text-ink">
                  Marks for {student}
                </h3>
                <p className="text-sm text-muted">Out of {total}.</p>
              </div>
              <button type="button" onClick={close} className="rounded-lg p-1 text-muted hover:bg-soft hover:text-ink" aria-label="Close">
                <CloseIcon className="size-5" />
              </button>
            </div>

            <label htmlFor={`marks-${resultId}`} className="mt-4 block text-sm font-medium text-ink">
              Marks
            </label>
            <input
              id={`marks-${resultId}`}
              type="number"
              inputMode="decimal"
              min={0}
              max={total}
              step="0.01"
              value={value}
              autoFocus
              onChange={(e) => {
                setValue(e.target.value);
                setError(null);
              }}
              className="mt-1.5 block h-11 w-full rounded-xl border border-line px-3 text-ink outline-none focus:border-brand-purple"
            />
            <label htmlFor={`feedback-${resultId}`} className="mt-4 block text-sm font-medium text-ink">
              Feedback <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id={`feedback-${resultId}`}
              rows={4}
              maxLength={2000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1.5 block w-full rounded-xl border border-line px-3 py-2 text-sm text-ink outline-none focus:border-brand-purple"
            />
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={busy}>
                {busy ? "Saving..." : "Save marks"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
