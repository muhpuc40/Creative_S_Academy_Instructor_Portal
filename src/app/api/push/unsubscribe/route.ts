import { forwardToLaravel } from "@/lib/account";

/** POST /api/push/unsubscribe   browser notifications turned off on this browser */
export async function POST(request: Request) {
  return forwardToLaravel(request, "/push/unsubscribe", { body: {} });
}
