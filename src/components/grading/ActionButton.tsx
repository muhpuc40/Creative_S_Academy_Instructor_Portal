"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendAccount } from "@/lib/account-client";
import { cn } from "@/lib/format";

/**
 * A small button that sends one request to /api/account/{path} (absent, undo, a mark), then reloads the page's data.
 * `confirm`: asked first. A refusal (e.g. "The exam is still taking answers.") shows under it.
 */
export function ActionButton({
  path,
  method = "POST",
  body,
  confirm,
  active = false,
  disabled = false,
  title,
  className,
  children,
}: {
  path: string;
  method?: "POST" | "PUT" | "DELETE";
  body?: Record<string, unknown>;
  confirm?: string;
  /** shown as the current choice (attendance) */
  active?: boolean;
  disabled?: boolean;
  title?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    if (busy || (confirm && !window.confirm(confirm))) return;
    setBusy(true);
    setError(null);
    const result = await sendAccount<{ message?: string }>(path, method, body ?? {});
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.refresh();
  }

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={run}
        disabled={busy || disabled}
        title={title}
        aria-pressed={active || undefined}
        className={cn(
          "inline-flex h-8 items-center justify-center whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition disabled:cursor-not-allowed",
          active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:bg-soft disabled:opacity-40",
          busy && "opacity-60",
          className,
        )}
      >
        {children}
      </button>
      {error && <span className="max-w-56 whitespace-normal text-right text-xs text-red-600">{error}</span>}
    </span>
  );
}
