import { forwardToLaravel } from "@/lib/account";

/** DELETE /api/account/results/{id}/absent -> Laravel: take an absent mark back. */
export async function DELETE(request: Request, ctx: RouteContext<"/api/account/results/[id]/absent">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found." }, { status: 404 });

  return forwardToLaravel(request, `/results/${id}/absent`, { method: "DELETE" });
}
