export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** "Imran Hossain" -> "Imran" */
export function firstName(name: string | null | undefined): string {
  return (name ?? "").trim().split(/\s+/)[0] ?? "";
}

/** "2026-12-06T10:00:00+06:00" -> "6 Dec 2026" ("6 Dec" without the year) */
export function shortDate(iso: string, withYear = true): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: withYear ? "numeric" : undefined, timeZone: "Asia/Dhaka" });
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
