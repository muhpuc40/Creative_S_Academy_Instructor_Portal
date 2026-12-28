import { forwardToLaravel } from "@/lib/account";

/** GET /api/account/classes/{id}/join -> Laravel: the meeting link of their own live class (Start class), or why it can't start. */
export async function GET(request: Request, ctx: RouteContext<"/api/account/classes/[id]/join">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found." }, { status: 404 });

  return forwardToLaravel(request, `/classes/${id}/join`, { method: "GET" });
}
