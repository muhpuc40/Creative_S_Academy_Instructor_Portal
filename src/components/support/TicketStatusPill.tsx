import { StatusPill } from "@/components/panel/StatusPill";
import type { TicketStatus } from "@/types/support";

/** In the instructor's words: open = waiting for support, answered = support replied. */
const STATUS = { open: ["amber", "Waiting for reply"], answered: ["green", "Answered"], closed: ["grey", "Closed"] } as const;

export function TicketStatusPill({ status }: { status: TicketStatus }) {
  const [tone, label] = STATUS[status];
  return <StatusPill tone={tone}>{label}</StatusPill>;
}
