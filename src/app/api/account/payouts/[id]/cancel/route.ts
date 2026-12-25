import { forwardToLaravel } from "@/lib/account";

/** POST /api/account/payouts/{id}/cancel -> Laravel: take back the open request (the money is back in the balance). */
export async function POST(request: Request, ctx: RouteContext<"/api/account/payouts/[id]/cancel">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found." }, { status: 404 });

  return forwardToLaravel(request, `/payouts/${id}/cancel`, { body: {} });
}
