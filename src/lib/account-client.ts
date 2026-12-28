// Browser side of Settings: talks only to this site's /api/account/* route handlers.
import { readResult, type PostResult } from "./auth/client";

/** A field's first error, also for list fields (attachments.0 -> attachments). */
export function fieldError(errors: Record<string, string>, key: string): string | undefined {
  return errors[key] ?? Object.entries(errors).find(([field]) => field.startsWith(`${key}.`))?.[1];
}

/** Sends to /api/account/{path}. A JSON object is sent as JSON, FormData as multipart. An ended session goes to /login. */
export async function sendAccount<T>(path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body: Record<string, unknown> | FormData = {}): Promise<PostResult<T>> {
  try {
    const res = await fetch(`/api/account/${path}`, {
      method,
      headers: body instanceof FormData ? { Accept: "application/json" } : { "Content-Type": "application/json", Accept: "application/json" },
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
    const result = await readResult<T>(res);
    // a route handler (clears the cookie, then /login), so a full page load, not router.push
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (res.status === 401) window.location.assign("/api/auth/expired");
    return result;
  } catch {
    return { ok: false, status: 0, message: "No internet connection. Please try again.", errors: {} };
  }
}
