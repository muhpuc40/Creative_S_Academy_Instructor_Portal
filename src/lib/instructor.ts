// Server only. Reads for the panel pages, with the instructor's token from the cookie.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { TOKEN_COOKIE } from "./auth/cookies";
import { instructorApi } from "./auth/laravel";
import type { Device } from "@/types/instructor";
import type { NotificationPage } from "@/types/notification";
import type { ProfileData } from "@/types/profile";

/**
 * GET /api/v1/instructor{path} as the signed-in instructor.
 * 401/403 -> signed out (/api/auth/expired); Laravel down or any other error -> null (the page shows "try again").
 */
async function get<T>(path: string): Promise<T | null> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await instructorApi(path, { method: "GET", token });
  if (res.status === 401 || res.status === 403) redirect("/api/auth/expired");
  return res.status === 200 ? (res.data as T) : null;
}

/** The instructor's signed-in devices, this one included (is_current). */
export async function getDevices() {
  return (await get<{ data: Device[] }>("/devices"))?.data ?? null;
}

/** First page of the notification bell (the /notifications page). */
export const getNotifications = () => get<NotificationPage>("/notifications?page=1");

/** The profile page: address, professional details, ID and where payouts go. */
export const getProfileDetails = () => get<ProfileData>("/details");

