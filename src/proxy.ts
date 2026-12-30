import { NextResponse, type NextRequest } from "next/server";

/**
 * Quick login checks before the page renders (cookie presence only; the pages still ask
 * Laravel who the instructor is, and sign out an expired token).
 *  - any panel page while logged out          -> /login?next=/the/page (back there after login)
 *  - /login, /register, /forgot-password while logged in -> ?next=... (same site only) or /
 *
 * No redirect loop: an expired token goes through /api/auth/expired, which deletes the cookie
 * before sending the instructor to /login?expired=1, so they arrive here logged out.
 */
const TOKEN_COOKIE = "csa_ins_token"; // same name as lib/auth/cookies.ts (that file is server-only)
const AUTH_PAGES = ["/login", "/register", "/forgot-password"];

export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const signedIn = Boolean(request.cookies.get(TOKEN_COOKIE)?.value);
  const authPage = AUTH_PAGES.includes(pathname);

  if (!authPage && !signedIn) {
    const url = new URL("/login", request.url);
    if (pathname !== "/") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  if (authPage && signedIn) {
    return NextResponse.redirect(new URL(safeNext(searchParams.get("next")), request.url));
  }

  return NextResponse.next();
}

/** Only a path on this site ("/commissions"), never another site ("//evil.com", "https://...") or an auth page. */
function safeNext(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  return AUTH_PAGES.some((page) => next === page || next.startsWith(`${page}?`)) ? "/" : next;
}

export const config = {
  // every page; not the API routes, Next's files, icons, the service worker, robots.txt or .well-known
  matcher: ["/((?!api/|_next/|\\.well-known/|favicon\\.ico|icon-|badge-|logo\\.png|robots\\.txt|sw\\.js|manifest\\.webmanifest).*)"],
};
