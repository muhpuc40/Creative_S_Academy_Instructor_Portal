import { forwardToLaravel } from "@/lib/account";

/** POST /api/account/payouts { amount } -> Laravel POST payouts: ask for that much of the balance. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { amount?: unknown } | null;
  return forwardToLaravel(request, "/payouts", { body: { amount: body?.amount ?? null } });
}
