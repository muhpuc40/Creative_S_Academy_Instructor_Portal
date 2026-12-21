"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/format";
import { loadNotifications, markAllRead, markRead } from "@/lib/notifications/client";
import { notificationStore, useUnread } from "@/lib/notifications/store";
import type { NotificationPage, PanelNotification } from "@/types/notification";
import { NoNotifications, NotificationItem } from "./NotificationItem";

/** /notifications: every notification, newest first. The first page comes with the page; "Load more" fetches the next 15. */
export function NotificationsFeed({ initial }: { initial: NotificationPage }) {
  const unread = useUnread();
  const [items, setItems] = useState(initial.data);
  const [next, setNext] = useState(initial.next_page);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMore = async (page: number) => {
    setBusy(true);
    setError(null);
    const data = await loadNotifications(page);
    setBusy(false);
    if (!data) {
      setError("Couldn't load notifications. Please try again.");
      return;
    }
    setItems((current) => [...current, ...data.data.filter((n) => !current.some((c) => c.id === n.id))]);
    setNext(data.next_page);
  };

  const openItem = (item: PanelNotification) => {
    if (item.read) return;
    setItems((list) => list.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
    notificationStore.setUnread(notificationStore.get() - 1);
    void markRead(item.id);
  };

  const readAll = async () => {
    setItems((list) => list.map((n) => ({ ...n, read: true })));
    if (!(await markAllRead())) setError("Couldn't mark them as read. Please try again.");
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-white">
        <NoNotifications />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {(unread > 0 || items.some((n) => !n.read)) && (
        <div className="flex justify-end">
          <button type="button" onClick={readAll} className="text-sm font-semibold text-brand hover:underline">
            Mark all as read
          </button>
        </div>
      )}

      {error && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</p>}

      <ul className={cn("divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white", busy && "opacity-60")}>
        {items.map((item) => (
          <li key={item.id}>
            <NotificationItem item={item} onOpen={openItem} />
          </li>
        ))}
      </ul>

      {next && (
        <div className="text-center">
          <Button variant="outline" size="sm" onClick={() => void loadMore(next)} disabled={busy}>
            {busy ? "Loading…" : "Load more"}
          </Button>
        </div>
      )}
    </div>
  );
}
