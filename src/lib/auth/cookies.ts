// Server only (next/headers + node:crypto): never import this from a "use client" file.
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Login cookies. Set and cleared only in the /api/auth/* route handlers.
 * Named csa_ins_*, so on localhost they never clash with the student website's csa_* cookies
 * (cookies are shared between ports of the same host).
 *
 *  csa_ins_token   Sanctum token, httpOnly: browser JavaScript can never read it.
 *  csa_ins_device  This browser's device id, httpOnly. Sent with every login, so a device that
 *                  signed in before skips the OTP step, and the device limit works.
 */
export const TOKEN_COOKIE = "csa_ins_token";
const DEVICE_COOKIE = "csa_ins_device";
const RESET_COOKIE = "csa_ins_reset";

const DAY = 60 * 60 * 24;
const TOKEN_MAX_AGE = 30 * DAY; // same as Laravel sanctum.expiration (43200 minutes)
const DEVICE_MAX_AGE = 5 * 365 * DAY;

const base = { sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", httpOnly: true } as const;

/** This browser's device id; a new random one the first time. */
export async function deviceId(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(DEVICE_COOKIE)?.value;
  if (existing && /^[a-f0-9]{64}$/.test(existing)) return existing;

  const id = randomBytes(32).toString("hex");
  jar.set(DEVICE_COOKIE, id, { ...base, maxAge: DEVICE_MAX_AGE });
  return id;
}

export async function startSession(token: string): Promise<void> {
  (await cookies()).set(TOKEN_COOKIE, token, { ...base, maxAge: TOKEN_MAX_AGE });
}

/** Signs this browser out. The device cookie stays, so this device is still known next time. */
export async function endSession(): Promise<void> {
  (await cookies()).delete(TOKEN_COOKIE);
}

/**
 * Password reset: after the code is verified Laravel gives a one-time reset token (valid ~10 min).
 * It is kept in a short-lived httpOnly cookie for the "set new password" step, never in JavaScript.
 */
export async function keepResetToken(token: string, seconds: number): Promise<void> {
  (await cookies()).set(RESET_COOKIE, token, { ...base, maxAge: Math.max(60, seconds) });
}

export async function resetToken(): Promise<string> {
  return (await cookies()).get(RESET_COOKIE)?.value ?? "";
}

export async function forgetResetToken(): Promise<void> {
  (await cookies()).delete(RESET_COOKIE);
}
