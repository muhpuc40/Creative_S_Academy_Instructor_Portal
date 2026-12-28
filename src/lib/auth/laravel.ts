// Server only: calls the Laravel instructor API from the /api/auth/* route handlers and the pages. The browser never talks to Laravel directly, so the token stays server-side.

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

export type LaravelResponse = { status: number; data: Record<string, unknown> };

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: Record<string, unknown>;
  /** multipart (a photo upload); sent as is, instead of `body` */
  form?: FormData;
  token?: string;
  /** The visitor's request, so Laravel sees their browser and IP, not this server's. */
  from?: Request;
};

/** GET/POST/PUT/PATCH/DELETE /api/v1/instructor{path}. Never throws: an unreachable API comes back as status 503. */
export async function instructorApi(path: string, { method = "POST", body, form, token, from }: Options = {}): Promise<LaravelResponse> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body && !form) headers["Content-Type"] = "application/json"; // FormData sets its own multipart boundary
  if (token) headers.Authorization = `Bearer ${token}`;

  const userAgent = from?.headers.get("user-agent");
  if (userAgent) headers["User-Agent"] = userAgent;
  const ip = from ? visitorIp(from) : null;
  if (ip) headers["X-Forwarded-For"] = ip;

  try {
    const res = await fetch(`${API_URL}/api/v1/instructor${path}`, {
      method,
      headers,
      body: form ?? (body ? JSON.stringify(body) : undefined),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    return { status: res.status, data };
  } catch {
    return { status: 503, data: { message: "Can't reach the server right now. Please try again." } };
  }
}

/**
 * The visitor's IP, passed to Laravel (it trusts this website's server) for login history,
 * device records and rate limits.
 * The LAST X-Forwarded-For entry is used: it is the one added by the server right in front of this
 * website (nginx with `$proxy_add_x_forwarded_for`, or Next itself when nothing is in front).
 * Earlier entries come from the visitor's own request and can be faked to dodge the login limits.
 */
function visitorIp(request: Request): string | null {
  const chain = request.headers.get("x-forwarded-for")?.split(",").map((part) => part.trim()).filter(Boolean) ?? [];
  return chain.at(-1) ?? null;
}

/**
 * Bangladeshi mobile numbers: "+8801818173025", "8801818173025" and "01818173025" are all the same
 * number; Laravel stores and validates "01818173025", so the +88 prefix is dropped here.
 */
export function normalizePhone(value: string): string {
  const v = value.replace(/[\s-]/g, "");
  return /^\+?8801[3-9]\d{8}$/.test(v) ? v.replace(/^\+?88/, "") : v;
}

/** A login field is an email or a phone; only phones are normalized. */
export function normalizeLogin(value: string): string {
  return value.includes("@") ? value.trim() : normalizePhone(value);
}

/** "Chrome on Windows" etc., shown in the device list. */
export function describeDevice(userAgent: string | null): { device_name: string; browser: string; platform: string } {
  const ua = userAgent ?? "";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Browser";
  const platform = /Android/.test(ua)
    ? "Android"
    : /iPhone|iPad|iPod/.test(ua)
      ? "iOS"
      : /Windows/.test(ua)
        ? "Windows"
        : /Mac OS X|Macintosh/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "Unknown";
  return { device_name: `${browser} on ${platform}`, browser, platform };
}

/**
 * GET a private file (their own ID scan, a support attachment) as the signed-in instructor: Laravel's raw
 * response, so the route handler can pass the bytes on. null when the API can't be reached.
 */
export async function instructorFile(path: string, token: string): Promise<globalThis.Response | null> {
  try {
    return await fetch(`${API_URL}/api/v1/instructor${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return null;
  }
}
