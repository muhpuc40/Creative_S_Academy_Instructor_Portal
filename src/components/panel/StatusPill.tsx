import { cn } from "@/lib/format";

const TONES = {
  grey: "bg-slate-100 text-slate-600",
  green: "bg-green-50 text-green-700",
  purple: "bg-soft text-brand-purple",
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-sky-50 text-sky-700",
  red: "bg-red-50 text-red-600",
} as const;

/** ● Signed up, ○ Visited, ... */
export function StatusPill({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium", TONES[tone])}>
      <span className={cn("size-1.5 rounded-full", tone === "grey" ? "border border-current" : "bg-current")} aria-hidden />
      {children}
    </span>
  );
}
