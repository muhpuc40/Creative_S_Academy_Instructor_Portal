// Server only. The signed-in instructor, for the panel pages.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { TOKEN_COOKIE } from "./cookies";
import { instructorApi } from "./laravel";
import type { Instructor, InstructorProfile } from "@/types/auth";

export type Me = { instructor: Instructor; profile: InstructorProfile };

/**
 * The signed-in instructor with their title and bio (GET /api/v1/instructor/me).
 * Read once per request (React cache), so the topbar and the page can both call it.
 *  - no token            -> /login
 *  - Laravel says 401/403 -> /api/auth/expired (clears the cookie, then /login)
 *  - Laravel unreachable -> null (the page shows a "try again" message instead of logging out)
 */
export const getMe = cache(async (): Promise<Me | null> => {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await instructorApi("/me", { method: "GET", token });
  if (res.status === 401 || res.status === 403) redirect("/api/auth/expired");
  if (res.status !== 200 || !res.data.user) return null;

  const p = (res.data.instructor ?? {}) as Partial<InstructorProfile>;
  return {
    instructor: res.data.user as Instructor,
    profile: {
      designation: typeof p.designation === "string" ? p.designation : null,
      bio: typeof p.bio === "string" ? p.bio : null,
    },
  };
});
