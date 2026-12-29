// The URL of a list: ?filter=, ?search= and ?page=. Read by the pages, written by the filters, the search and the pager.

type Query = Record<string, string | string[] | undefined>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

/** ?page= as a number, 1 or more. */
export const readPage = (query: Query) => Math.max(1, Number.parseInt(one(query.page), 10) || 1);

/** ?search= trimmed, at most 100 characters. */
export const readSearch = (query: Query) => one(query.search).trim().slice(0, 100);

/** ?filter= when it's one of `allowed`, else "all"; with the search and the page. */
export function readListParams(query: Query, allowed: readonly string[]) {
  const filter = allowed.includes(one(query.filter)) ? one(query.filter) : "all";
  return { filter, search: readSearch(query), page: readPage(query) };
}

/** base + only what isn't the default: /exams/1?filter=graded&page=2 */
export function listUrl(base: string, { filter = "all", search = "", page = 1 }: { filter?: string; search?: string; page?: number }) {
  const qs = new URLSearchParams({ ...(filter !== "all" ? { filter } : {}), ...(search ? { search } : {}), ...(page > 1 ? { page: String(page) } : {}) }).toString();
  return qs ? `${base}?${qs}` : base;
}
