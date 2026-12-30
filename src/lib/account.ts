// Server only: the /api/account/* (Settings) and /api/notifications route handlers pass the instructor's request on to Laravel.
import { cookies } from "next/headers";
import { TOKEN_COOKIE } from "./auth/cookies";
import { instructorApi, instructorChunk, instructorFile } from "./auth/laravel";
import { errorResponse, fromOtherSite } from "./auth/respond";

/**
 * Sends the request to Laravel with the token from the httpOnly cookie and answers with Laravel's
 * message (and field errors). Requests from another website are refused; a missing or rejected
 * token answers 401 { expired: true }, so the page sends them to log in again.
 * `allow403`: in Live chat 403 means "only group admins can do this", not "signed out".
 */
export async function forwardToLaravel(
  request: Request,
  path: string,
  { allow403 = false, ...payload }: { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: Record<string, unknown>; form?: FormData; allow403?: boolean },
): Promise<Response> {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const res = token ? await instructorApi(path, { ...payload, token, from: request }) : null;
  if (!res || res.status === 401 || (res.status === 403 && !allow403)) {
    return Response.json({ message: "Your session has ended. Please log in again.", expired: true }, { status: 401 });
  }
  return res.status >= 200 && res.status < 300 ? Response.json(res.data) : errorResponse(res);
}

/** A private file (a support attachment) as the signed-in instructor: the bytes passed on, or 404. Same as the student site. */
export async function forwardFile(path: string): Promise<Response> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const res = token ? await instructorFile(path, token) : null;
  if (!res || !res.ok || !res.body) return new Response("Not found.", { status: 404 });

  const headers = new Headers({ "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600" });
  for (const name of ["content-type", "content-length", "content-disposition"]) {
    const value = res.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(res.body, { status: 200, headers });
}

/** One piece of an upload is 10 MB (chunkit's chunk_size); this leaves room for the form around it. */
const MAX_CHUNK_BYTES = 12 * 1024 * 1024;

/**
 * For a file sent in pieces (Live chat): streams the piece straight on to Laravel
 * (with its Upload-Offset header) and passes the answer back, Upload-Offset included.
 */
export async function forwardChunk(request: Request, path: string): Promise<Response> {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return Response.json({ message: "Your session has ended. Please log in again.", expired: true }, { status: 401 });

  if (!(request.headers.get("content-type") ?? "").startsWith("multipart/form-data") || !request.body) {
    return Response.json({ message: "Nothing was sent." }, { status: 422 });
  }
  if (Number(request.headers.get("content-length")) > MAX_CHUNK_BYTES) {
    return Response.json({ message: "This piece of the file is too large." }, { status: 413 });
  }

  const res = await instructorChunk(path, request, token);
  if (res.status === 401) {
    return Response.json({ message: "Your session has ended. Please log in again.", expired: true }, { status: 401 });
  }
  return Response.json(res.data, { status: res.status, headers: res.offset !== null ? { "Upload-Offset": res.offset } : undefined });
}
