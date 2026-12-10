import { deviceId } from "@/lib/auth/cookies";
import { describeDevice, normalizePhone, instructorApi } from "@/lib/auth/laravel";
import { authResponse, fromOtherSite, readFields } from "@/lib/auth/respond";

/**
 * POST /api/auth/register   {name, email, phone, password}
 * Nothing is saved yet: Laravel replies with a challenge, and the account is created only
 * after the emailed / texted code is verified. A new instructor is active at once; an admin assigns batches.
 */
export async function POST(request: Request) {
  const blocked = fromOtherSite(request);
  if (blocked) return blocked;

  const { name, email, phone, password } = await readFields(request, ["name", "email", "phone", "password"]);

  const res = await instructorApi("/register", {
    from: request,
    body: {
      name,
      email,
      phone: normalizePhone(phone),
      password,
      device_id: await deviceId(),
      ...describeDevice(request.headers.get("user-agent")),
    },
  });

  return authResponse(res);
}
