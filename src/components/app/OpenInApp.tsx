"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { CloseIcon } from "@/components/ui/Icons";
import { androidApp } from "@/config/site";

const DISMISS_KEY = "csa_ins_app_bar_hidden_until";
const HIDE_FOR = 30 * 24 * 60 * 60 * 1000; // "Not now" hides it for 30 days

/**
 * "Open in app" bar at the bottom of the screen, on Android phones only, once the Kotlin app exists
 * (NEXT_PUBLIC_ANDROID_PACKAGE set). "Open" opens the same page in the app; without the app installed,
 * Android goes to its Play Store page instead. Hidden inside the app itself (a WebView that adds
 * "CSAInstructorApp" to its user agent) and for 30 days after "Not now".
 */
export function OpenInApp() {
  const show = useSyncExternalStore(noSubscribe, shouldShow, () => false);
  const [closed, setClosed] = useState(false);
  if (!show || closed) return null;

  const close = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + HIDE_FOR));
    } catch {}
    setClosed(true);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] animate-slide-up border-t border-line bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(26,21,48,0.08)]">
      <div className="mx-auto flex max-w-md items-center gap-3">
        <Image src="/icon-192.png" alt="" width={40} height={40} className="rounded-xl" />
        <p className="min-w-0 flex-1 text-sm">
          <span className="block font-semibold text-ink">Instructor app</span>
          <span className="block truncate text-muted">Faster, with notifications</span>
        </p>
        <a href={appUrl()} className="bg-brand-gradient rounded-full px-4 py-2 text-sm font-semibold text-white">
          Open
        </a>
        <button type="button" onClick={close} aria-label="Not now" className="grid size-8 place-items-center rounded-full text-muted hover:bg-soft">
          <CloseIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}

function shouldShow(): boolean {
  if (!androidApp.package) return false;
  const ua = navigator.userAgent;
  if (!/Android/i.test(ua) || /CSAInstructorApp/.test(ua)) return false;
  try {
    return Number(localStorage.getItem(DISMISS_KEY) ?? 0) < Date.now();
  } catch {
    return true;
  }
}

/** This page in the app (Android intent link), falling back to the app's Play Store page. */
function appUrl(): string {
  const { host, pathname, search } = window.location;
  const store = `https://play.google.com/store/apps/details?id=${androidApp.package}`;
  return `intent://${host}${pathname}${search}#Intent;scheme=https;package=${androidApp.package};S.browser_fallback_url=${encodeURIComponent(store)};end`;
}

const noSubscribe = () => () => {};
