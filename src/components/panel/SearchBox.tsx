import Link from "next/link";
import { listUrl } from "@/lib/list";

/** Search students by name (?search=, back to page 1), keeping the open filter. Reset clears the search. */
export function SearchBox({ base, search, filter = "all" }: { base: string; search: string; filter?: string }) {
  return (
    <form action={base} className="flex gap-2">
      {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
      <input
        type="search"
        name="search"
        defaultValue={search}
        placeholder="Search by name..."
        aria-label="Search by name"
        className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-brand-purple sm:w-60"
      />
      <button type="submit" className="h-10 rounded-xl border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-soft">
        Search
      </button>
      {search && (
        <Link href={listUrl(base, { filter })} className="inline-flex h-10 items-center px-2 text-sm font-medium text-muted hover:text-ink">
          Reset
        </Link>
      )}
    </form>
  );
}
