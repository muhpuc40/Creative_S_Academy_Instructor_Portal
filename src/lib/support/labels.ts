import type { TicketStatus } from "@/types/support";

/** A small coloured pill, the same as the student site's StatusBadge. */
export type Badge = { label: string; className: string };

export const badgeClass = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset";

const green = "bg-green-50 text-green-700 ring-green-600/20";
const amber = "bg-amber-50 text-amber-800 ring-amber-600/20";
const grey = "bg-slate-100 text-slate-600 ring-slate-500/20";

/** A support ticket, in the instructor's words: open = waiting for support, answered = support replied. */
export const ticketBadge: Record<TicketStatus, Badge> = {
  open: { label: "Waiting for reply", className: amber },
  answered: { label: "Answered", className: green },
  closed: { label: "Closed", className: grey },
};
