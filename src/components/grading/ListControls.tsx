import Link from "next/link";
import { ScrollRow } from "@/components/panel/ScrollRow";
import { cn } from "@/lib/format";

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
  const href = (key: string) => {
    const qs = new URLSearchParams({ ...(key !== "all" ? { filter: key } : {}), ...(search ? { search } : {}) }).toString();
    return qs ? `${base}?${qs}` : base;
  };

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <ScrollRow label="Filter" current={filter}>
        <ul className="flex w-max gap-1 whitespace-nowrap p-1.5 md:gap-2 md:p-0">
          {filters.map((f) => (
            <li key={f.key}>
              <Link
                href={href(f.key)}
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
      <form action={base} className="flex gap-2">
        {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
        <input
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Search by name..."
          aria-label="Search by name"
          className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-brand-purple lg:w-60"
        />
        <button type="submit" className="h-10 rounded-xl border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-soft">
          Search
        </button>
        {search && (
          <Link href={href(filter)} className="inline-flex h-10 items-center px-2 text-sm font-medium text-muted hover:text-ink">
            Reset
          </Link>
        )}
      </form>
    </div>
  );
}

/** "?filter=...&search=...&page=..." readers for these pages. */
export function readListParams(query: Record<string, string | string[] | undefined>, allowed: readonly string[]) {
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
  const filter = allowed.includes(one(query.filter)) ? one(query.filter) : "all";
  const search = one(query.search).trim().slice(0, 100);
  const page = Math.max(1, Number.parseInt(one(query.page) || "1", 10) || 1);
  return { filter, search, page };
}

/** The URL of page n, keeping the filter and the search. */
export function listHref(base: string, filter: string, search: string) {
  return (n: number) => {
    const qs = new URLSearchParams({ ...(filter !== "all" ? { filter } : {}), ...(search ? { search } : {}), ...(n > 1 ? { page: String(n) } : {}) }).toString();
    return qs ? `${base}?${qs}` : base;
  };
}
