// Server only: the /api/account/* route handlers (Settings) pass the instructor's request on to Laravel.
import { cookies } from "next/headers";
import { TOKEN_COOKIE } from "./auth/cookies";
import { instructorApi } from "./auth/laravel";
import { errorResponse, fromOtherSite } from "./auth/respond";

/**
 * Sends the request to Laravel with the token from the httpOnly cookie and answers with Laravel's
 * message (and field errors). Requests from another website are refused; a missing or rejected
 * token answers 401 { expired: true }, so the page sends them to log in again.
 */
export async function forwardToLaravel(
  request: Request,
  path: string,
  payload: { method?: "GET" | "POST" | "PUT"; body?: Record<string, unknown>; form?: FormData },
): Promise<Response> {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const res = token ? await instructorApi(path, { ...payload, token, from: request }) : null;
  if (!res || res.status === 401 || res.status === 403) {
    return Response.json({ message: "Your session has ended. Please log in again.", expired: true }, { status: 401 });
  }
  return res.status >= 200 && res.status < 300 ? Response.json(res.data) : errorResponse(res);
}
