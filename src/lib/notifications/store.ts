"use client";

import { useSyncExternalStore } from "react";

/** The unread count the bell and the notifications page share (first from GET me, then kept up to date here). */
let unread = 0;
const listeners = new Set<() => void>();

export const notificationStore = {
  get: () => unread,
  setUnread: (value: number) => {
    unread = Math.max(0, value);
    listeners.forEach((listener) => listener());
  },
};

export function useUnread(): number {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => unread,
    () => 0,
  );
}
