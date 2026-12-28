"use client";

import { useState } from "react";
import { VideoIcon } from "@/components/ui/Icons";
import { buttonClasses } from "@/components/ui/Button";

/**
 * Start class: asks for the meeting link of their own live class (it is never sent with the schedule) and opens it
 * in a new tab. The tab is opened first, so a popup blocker doesn't stop it, then sent to the link.
 */
export function StartClassButton({ classId, compact = false }: { classId: number; compact?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setBusy(true);
    setError(null);
    const tab = window.open("", "_blank");
    try {
      const res = await fetch(`/api/account/classes/${classId}/join`, { headers: { Accept: "application/json" } });
      const body = (await res.json().catch(() => ({}))) as { data?: { url?: string }; message?: string; expired?: boolean };
      if (res.status === 401 && body.expired) {
        tab?.close();
        // a route handler (clears the cookie, then /login), so a full page load, not router.push
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/api/auth/expired");
        return;
      }
      if (!res.ok || !body.data?.url) {
        tab?.close();
        setError(body.message ?? "Couldn't open the class. Please try again.");
        return;
      }
      if (tab) {
        tab.opener = null;
        tab.location.href = body.data.url;
      } else {
        window.location.assign(body.data.url);
      }
    } catch {
      tab?.close();
      setError("No internet connection. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={start}
        disabled={busy}
        className={buttonClasses("primary", "sm", compact ? "gap-1.5 px-3" : undefined)}
      >
        <VideoIcon className="size-4" /> {busy ? "Opening..." : "Start class"}
      </button>
      {error && <span className="max-w-52 text-xs text-red-600 whitespace-normal">{error}</span>}
    </span>
  );
}
