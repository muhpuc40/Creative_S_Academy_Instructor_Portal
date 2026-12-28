import Link from "next/link";
import { ChevronLeftIcon } from "@/components/ui/Icons";

/**
 * The top of a details page (a batch, an exam, an assignment, a class's attendance), the same everywhere:
 * title with its badges, the description under it, and Back on the right.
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
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">{title}</h2>
        {badges}
      </div>
      <Link
        href={backHref}
        className="inline-flex h-10 items-center gap-1.5 self-start rounded-xl border border-line bg-white pl-3 pr-4 text-sm font-medium text-ink hover:bg-soft sm:row-span-2"
      >
        <ChevronLeftIcon className="size-4" /> Back
      </Link>
      {/* on a phone it goes under Back too, across the full width */}
      {description && <p className="col-span-2 text-sm text-muted sm:col-span-1">{description}</p>}
    </div>
  );
}
