import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";

/** ‹ Previous   Page 2 of 13   Next › (hidden when everything fits on one page). `href(n)` = the URL of page n. */
export function Pager({ page, lastPage, href }: { page: number; lastPage: number; href: (page: number) => string }) {
  if (lastPage <= 1) return null;
  const current = Math.min(page, lastPage);

  const button = "inline-flex h-10 items-center gap-1 rounded-xl border border-line bg-white px-4 text-sm font-medium";
  const disabled = "pointer-events-none opacity-40";

  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3">
      <Link href={href(current - 1)} aria-disabled={current <= 1} className={cn(button, current <= 1 && disabled)}>
        <ChevronLeftIcon className="size-4" /> Previous
      </Link>
      <span className="text-sm text-muted">
        Page {current} of {lastPage}
      </span>
      <Link href={href(current + 1)} aria-disabled={current >= lastPage} className={cn(button, current >= lastPage && disabled)}>
        Next <ChevronRightIcon className="size-4" />
      </Link>
    </nav>
  );
}
