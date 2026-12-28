"use client";

import Link from "next/link";
import { BellIcon, ChatIcon, CheckIcon, CloseIcon, FileIcon, LockIcon, UserIcon } from "@/components/ui/Icons";
import { cn, timeAgo } from "@/lib/format";
import type { PanelNotification } from "@/types/notification";

type Look = { icon: (p: React.SVGProps<SVGSVGElement>) => React.ReactNode; tone: string };

const good = "bg-emerald-50 text-emerald-600";
const info = "bg-soft text-brand";
const warn = "bg-amber-50 text-amber-600";
const bad = "bg-red-50 text-red-600";

/** Icon and colour per kind (anything new falls back to a bell). */
const LOOKS: Record<string, Look> = {
  welcome: { icon: UserIcon, tone: info },
  approved: { icon: CheckIcon, tone: good },
  rejected: { icon: CloseIcon, tone: bad },
  suspended: { icon: LockIcon, tone: warn },
  reactivated: { icon: CheckIcon, tone: good },
  support_replied: { icon: ChatIcon, tone: info },
  grading_assigned: { icon: FileIcon, tone: info },
};

/** Only a path in this panel; anything else opens the notifications page. */
function notificationHref(url: string): string {
  return url.startsWith("/") && !url.startsWith("//") ? url : "/notifications";
}

/**
 * One notification: icon, title (bold while unread), text and time. Opening it marks it read.
 * `compact` (the bell) cuts long text to two lines; the notifications page shows all of it.
 */
export function NotificationItem({ item, onOpen, compact = false }: { item: PanelNotification; onOpen: (item: PanelNotification) => void; compact?: boolean }) {
  const { icon: Icon, tone } = LOOKS[item.kind] ?? { icon: BellIcon, tone: info };

  return (
    <Link
      href={notificationHref(item.url)}
      onClick={() => onOpen(item)}
      className={cn(
        "flex gap-3 px-4 py-3 transition hover:bg-soft/70 focus-visible:bg-soft focus-visible:outline-none",
        !item.read && "bg-soft/40",
      )}
    >
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", tone)}>
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block text-sm text-ink", item.read ? "font-medium" : "font-semibold")}>{item.title}</span>
        <span className={cn("mt-0.5 block text-sm leading-snug text-muted", compact && "line-clamp-2")}>{item.body}</span>
        {/* the time depends on when it is shown: the server's and the browser's text may differ */}
        <time dateTime={item.created_at} suppressHydrationWarning className="mt-1 block text-xs text-muted/80">
          {timeAgo(item.created_at)}
        </time>
      </span>
      {!item.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" role="img" aria-label="Unread" />}
    </Link>
  );
}

/** Grey rows while the list loads. */
export function NotificationSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex gap-3 px-4 py-3">
          <span className="size-9 shrink-0 animate-pulse rounded-full bg-soft" />
          <span className="flex-1 space-y-2 py-1">
            <span className="block h-3 w-2/3 animate-pulse rounded bg-soft" />
            <span className="block h-3 w-full animate-pulse rounded bg-soft" />
          </span>
        </div>
      ))}
    </div>
  );
}

/** Nothing yet (bell and page). */
export function NoNotifications() {
  return (
    <div className="px-6 py-10 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-soft text-brand">
        <BellIcon className="size-5" />
      </span>
      <p className="mt-3 font-semibold text-ink">You&apos;re all caught up</p>
      <p className="mt-1 text-sm text-muted">News about your account shows here.</p>
    </div>
  );
}
