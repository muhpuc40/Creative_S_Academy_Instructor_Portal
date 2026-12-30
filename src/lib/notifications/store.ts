"use client";

import { useSyncExternalStore } from "react";

/**
 * What the bell and the notifications page share in the browser:
 *  unread   the badge number (first from GET me, then kept up to date here)
 *  push     browser notifications on this browser:
 *           unknown      not known yet (page still loading)
 *           unavailable  not set up on the server: show nothing
 *           unsupported  this browser has no Web Push
 *           ios-install  iPhone / iPad: only works from the Home Screen app
 *           blocked      the student said no (only the browser's site settings can undo it)
 *           off | on
 */
export type PushState = "unknown" | "unavailable" | "unsupported" | "ios-install" | "blocked" | "off" | "on";

let unread = 0;
let push: PushState = "unknown";
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

export const notificationStore = {
  get: () => unread,
  setUnread: (value: number) => {
    unread = Math.max(0, value);
    changed();
  },
  setPush: (value: PushState) => {
    push = value;
    changed();
  },
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useUnread = (): number => useSyncExternalStore(subscribe, () => unread, () => 0);

export const usePush = (): PushState => useSyncExternalStore(subscribe, () => push, () => "unknown");
