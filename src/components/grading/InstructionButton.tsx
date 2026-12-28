"use client";

import { useCallback, useState } from "react";
import { BookIcon, CloseIcon } from "@/components/ui/Icons";
import { useOverlay } from "@/hooks/useOverlay";

/** Instruction: what the students were told to do, in a dialog (Esc or a click outside closes it). */
export function InstructionButton({ title, text }: { title: string; text: string }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useOverlay(open, close);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-soft"
      >
        <BookIcon className="size-4" /> Instruction
      </button>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-ink/40 p-0 sm:place-items-center sm:p-4" onClick={close}>
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="instruction-title"
            className="flex max-h-[calc(100dvh-10rem)] w-full max-w-lg flex-col rounded-t-2xl bg-white text-left shadow-xl sm:rounded-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-line p-5">
              <div className="min-w-0">
                <h3 id="instruction-title" className="font-semibold text-ink">
                  Instruction
                </h3>
                <p className="text-sm text-muted">{title}</p>
              </div>
              <button type="button" onClick={close} autoFocus className="rounded-lg p-1 text-muted hover:bg-soft hover:text-ink" aria-label="Close">
                <CloseIcon className="size-5" />
              </button>
            </div>
            <p className="overflow-y-auto whitespace-pre-line p-5 text-sm leading-relaxed text-ink wrap-anywhere">{text}</p>
          </div>
        </div>
      )}
    </>
  );
}
