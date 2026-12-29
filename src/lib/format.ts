export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** "Imran Hossain" -> "Imran" */
export function firstName(name: string | null | undefined): string {
  return (name ?? "").trim().split(/\s+/)[0] ?? "";
}

/** 1500 -> "৳1,500.00", 12.5 -> "৳12.50": always 2 decimals, as stored (the same as the admin panel). */
export function taka(amount: number): string {
  return `৳${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** "2026-12-06T10:00:00+06:00" -> "6 Dec 2026" ("6 Dec" without the year) */
export function shortDate(iso: string, withYear = true): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: withYear ? "numeric" : undefined, timeZone: "Asia/Dhaka" });
}

/** "2026-12-06T10:00:00+06:00" -> "Sun" */
export function weekday(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { weekday: "short", timeZone: "Asia/Dhaka" });
}

/** ISO time (or a Date) -> "2026-12-06", its day in Bangladesh (calendar keys). */
export function dayKey(value: string | Date): string {
  return new Date(value).toLocaleDateString("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Dhaka" });
}

/** "2026-12-06T14:41:00+06:00" -> "2:41 pm" (Dhaka time) */
export function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" }).toLowerCase();
}

/** "just now", "5 minutes ago", "2 hours ago", "3 days ago", then the date. */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const units: [number, string][] = [[3600, "minute"], [86400, "hour"], [86400 * 7, "day"]];
  let size = 60;
  for (const [limit, unit] of units) {
    if (seconds < limit) {
      const n = Math.floor(seconds / size);
      return `${n} ${unit}${n === 1 ? "" : "s"} ago`;
    }
    size = limit;
  }
  return shortDate(iso);
}

/** ISO time -> "21 Nov 2026, 3:45 pm" in Bangladesh time (fixed zone, so server and browser match). Same as the student site. */
export function formatDateTime(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}
