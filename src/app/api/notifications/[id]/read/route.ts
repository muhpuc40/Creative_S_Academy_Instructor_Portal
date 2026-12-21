import { forwardToLaravel } from "@/lib/account";

/** POST /api/notifications/{id}/read */
export async function POST(request: Request, ctx: RouteContext<"/api/notifications/[id]/read">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ message: "Not found." }, { status: 404 });

  return forwardToLaravel(request, `/notifications/${id}/read`, { body: {} });
}
