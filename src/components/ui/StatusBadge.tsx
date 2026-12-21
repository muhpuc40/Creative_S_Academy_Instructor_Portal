import { cn } from "@/lib/format";
import { badgeClass, type Badge } from "@/lib/support/labels";

/** A small coloured pill: { label, className } from lib/support/labels.ts (same as the student site). */
export function StatusBadge({ badge }: { badge: Badge }) {
  return <span className={cn(badgeClass, badge.className)}>{badge.label}</span>;
}
