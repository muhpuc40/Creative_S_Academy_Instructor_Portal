import Link from "next/link";
import { ScrollRow } from "@/components/panel/ScrollRow";
import { SearchBox } from "@/components/panel/SearchBox";
import { cn } from "@/lib/format";
import { listUrl } from "@/lib/list";

/**
 * Filters (links, so the filter is in the URL; on a phone a box that swipes sideways, like the batch tabs) and a search-by-name box, above a list of students.
 * The search keeps the filter; a filter keeps the search; both go back to page 1.
 */
export function ListControls({
  base,
  filters,
  filter,
  search,
}: {
  base: string;
  filters: { key: string; label: string; count?: number }[];
  filter: string;
  search: string;
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <ScrollRow label="Filter" current={filter}>
        <ul className="flex w-max gap-1 whitespace-nowrap p-1.5 md:gap-2 md:p-0">
          {filters.map((f) => (
            <li key={f.key}>
              <Link
                href={listUrl(base, { filter: f.key, search })}
                aria-current={filter === f.key ? "page" : undefined}
                className={cn(
                  "flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition md:rounded-full md:border md:px-3.5",
                  filter === f.key ? "bg-brand-purple text-white md:border-brand-purple" : "text-muted hover:bg-soft hover:text-ink md:border-line md:bg-white md:text-ink",
                )}
              >
                {f.label}
                {f.count !== undefined && <span className={cn("rounded-full px-1.5 text-xs", filter === f.key ? "bg-white/20" : "bg-slate-100")}>{f.count}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </ScrollRow>
      <SearchBox base={base} search={search} filter={filter} />
    </div>
  );
}
