"use client";

// Browser side of the bell: talks only to this site's /api/notifications and /api/push route handlers.
import { readResult, type PostResult } from "@/lib/auth/client";
import type { NotificationPage } from "@/types/notification";
import { notificationStore } from "./store";

/** GET or POST /api{path}. */
export async function call<T>(path: string, method: "GET" | "POST", body?: unknown): Promise<PostResult<T>> {
  try {
    const res = await fetch(`/api${path}`, {
      method,
      headers: { Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    // a route handler (clears the cookie, then /login), so a full page load
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (res.status === 401) window.location.assign("/api/auth/expired");
    return await readResult<T>(res);
  } catch {
    return { ok: false, status: 0, message: "No internet connection. Please try again.", errors: {} };
  }
}

/** One page of notifications (newest first), or null if it couldn't load. Also refreshes the badge. */
export async function loadNotifications(page = 1): Promise<NotificationPage | null> {
  const res = await call<NotificationPage>(`/notifications?page=${page}`, "GET");
  if (!res.ok || !Array.isArray(res.data.data)) return null;

  notificationStore.setUnread(Number(res.data.unread) || 0);
  return res.data;
}

export async function markRead(id: string): Promise<void> {
  const res = await call<{ unread: number }>(`/notifications/${encodeURIComponent(id)}/read`, "POST");
  if (res.ok) notificationStore.setUnread(Number(res.data.unread) || 0);
}

export async function markAllRead(): Promise<boolean> {
  const res = await call<{ unread: number }>("/notifications/read-all", "POST");
  if (res.ok) notificationStore.setUnread(0);
  return res.ok;
}
