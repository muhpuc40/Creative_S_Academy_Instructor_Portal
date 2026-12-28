import Link from "next/link";
import { ChevronLeftIcon } from "@/components/ui/Icons";

/**
 * The top of a details page (a batch, an exam, an assignment, a class's attendance), the same everywhere:
 * title with its badges, one line under it, and Back on the right.
 */
export function DetailHeader({
  title,
  badges,
  description,
  backHref,
}: {
  title: string;
  /** status pills beside the title */
  badges?: React.ReactNode;
  description?: React.ReactNode;
  /** the list this page was opened from */
  backHref: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-bold text-ink">{title}</h2>
          {badges}
        </div>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      <Link href={backHref} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-white pl-3 pr-4 text-sm font-medium text-ink hover:bg-soft">
        <ChevronLeftIcon className="size-4" /> Back
      </Link>
    </div>
  );
}
