import { cookies } from "next/headers";
import { TOKEN_COOKIE } from "@/lib/auth/cookies";
import { instructorFile } from "@/lib/auth/laravel";

/** GET /api/account/details/document: the instructor's own ID scan, opened in a new tab. Never cached. */
export async function GET() {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  // relative Location: correct behind Nginx too (like /api/auth/expired)
  if (!token) return new Response(null, { status: 303, headers: { Location: "/login" } });

  const res = await instructorFile("/details/document", token);
  if (!res) return new Response("Can't reach the server right now. Please try again.", { status: 503 });
  if (res.status === 401 || res.status === 403) return new Response(null, { status: 303, headers: { Location: "/api/auth/expired" } });
  if (!res.ok) return new Response("No ID file on record.", { status: 404 });

  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "Content-Security-Policy": "sandbox",
    "X-Content-Type-Options": "nosniff",
  });
  for (const name of ["Content-Type", "Content-Disposition", "Content-Length"]) {
    const value = res.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(res.body, { status: 200, headers });
}
