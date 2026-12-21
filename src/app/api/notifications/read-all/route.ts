import { forwardToLaravel } from "@/lib/account";

/** POST /api/notifications/read-all */
export async function POST(request: Request) {
  return forwardToLaravel(request, "/notifications/read-all", { body: {} });
}
