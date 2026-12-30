"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { topbarIconButton } from "@/components/panel/Topbar";
import { BellIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";
import { loadNotifications, markAllRead, markRead } from "@/lib/notifications/client";
import { pushStateFor, syncPush } from "@/lib/notifications/push";
import { notificationStore, useUnread } from "@/lib/notifications/store";
import type { Push } from "@/lib/auth/session";
import type { PanelNotification } from "@/types/notification";
import { NoNotifications, NotificationItem, NotificationSkeleton } from "./NotificationItem";
import { PushRow } from "./PushSettings";

/** After the tab was hidden this long, coming back refreshes the badge (one request, no polling). */
const REFRESH_AFTER_HIDDEN_MS = 5 * 60 * 1000;

/**
 * The topbar bell. The badge comes with GET me (`unread`, no request of its own); the list loads
 * each time the bell is opened, which also refreshes the badge. A browser notification arriving while the panel is
 * open (the service worker tells this tab) adds to the badge at once. `unread` is null while loading.
 */
export function NotificationBell({ unread: initial, push }: { unread: number | null; push?: Push }) {
  const unread = useUnread();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<PanelNotification[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    const page = await loadNotifications(1);
    setLoading(false);
    if (!page) {
      setFailed(true);
      return;
    }
    setItems(page.data);
  }, []);

  const close = useCallback((focusButton = false) => {
    setOpen(false);
    if (focusButton) button.current?.focus();
  }, []);

  // first value from the server
  useEffect(() => {
    if (initial !== null) notificationStore.setUnread(initial);
  }, [initial]);

  // browser notifications; a login that gave permission before is registered again quietly
  const { available = false, enabled = false } = push ?? {};
  useEffect(() => {
    if (initial === null) return;
    notificationStore.setPush(pushStateFor(available, enabled));
    if (available && !enabled) void syncPush();
  }, [initial, available, enabled]);

  // the service worker: a notification arrived
  useEffect(() => {
    if (initial === null || !("serviceWorker" in navigator)) return;
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== "csa:notification") return;
      notificationStore.setUnread(notificationStore.get() + 1);
      if (open) void load();
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    navigator.serviceWorker.startMessages();
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [initial, open, load]);

  // back to a tab left open for a while: refresh the badge
  useEffect(() => {
    if (initial === null) return;
    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
      } else if (hiddenAt && Date.now() - hiddenAt > REFRESH_AFTER_HIDDEN_MS) {
        hiddenAt = 0;
        void load();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [initial, load]);

  // while open: a click outside or Esc closes it
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close(true);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const toggle = () => {
    if (open) return close();
    setOpen(true);
    void load();
  };

  const openItem = (item: PanelNotification) => {
    if (!item.read) {
      setItems((list) => list?.map((n) => (n.id === item.id ? { ...n, read: true } : n)) ?? null);
      notificationStore.setUnread(notificationStore.get() - 1);
      void markRead(item.id);
    }
    close();
  };

  const readAll = async () => {
    setItems((list) => list?.map((n) => ({ ...n, read: true })) ?? null);
    if (!(await markAllRead())) void load();
  };

  const count = initial === null ? 0 : unread;

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        onClick={toggle}
        disabled={initial === null}
        title="Notifications"
        aria-label={count ? `Notifications, ${count} unread` : "Notifications"}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(topbarIconButton, "relative")}
      >
        <BellIcon className="size-5" />
        {count > 0 && (
          <span className="absolute right-0.5 top-0.5 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="fixed inset-x-2 top-[4.25rem] z-40 flex max-h-[calc(100dvh-5rem)] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-ink/10 sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:max-h-[34rem] sm:w-96"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h2 className="font-semibold text-ink">Notifications</h2>
            {count > 0 && (
              <button type="button" onClick={readAll} className="text-xs font-semibold text-brand hover:underline">
                Mark all as read
              </button>
            )}
          </div>

          <PushRow />

          <div className="min-h-0 flex-1 overflow-y-auto">
            {items === null && loading && <NotificationSkeleton />}
            {items === null && failed && (
              <div className="px-4 py-8 text-center text-sm text-muted">
                Couldn&apos;t load notifications.{" "}
                <button type="button" onClick={() => void load()} className="font-semibold text-brand hover:underline">
                  Try again
                </button>
              </div>
            )}
            {items?.length === 0 && <NoNotifications />}
            {items && items.length > 0 && (
              <ul className={cn("divide-y divide-line", loading && "opacity-60")}>
                {items.map((item) => (
                  <li key={item.id}>
                    <NotificationItem item={item} onOpen={openItem} compact />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link
            href="/notifications"
            onClick={() => close()}
            className="border-t border-line px-4 py-3 text-center text-sm font-semibold text-brand transition hover:bg-soft"
          >
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
