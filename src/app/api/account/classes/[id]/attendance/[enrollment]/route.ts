import { forwardToLaravel } from "@/lib/account";

/** PUT /api/account/classes/{id}/attendance/{enrollment} { status } -> Laravel: a student's attendance at their own live class. */
export async function PUT(request: Request, ctx: RouteContext<"/api/account/classes/[id]/attendance/[enrollment]">) {
  const { id, enrollment } = await ctx.params;
  if (!/^\d+$/.test(id) || !/^\d+$/.test(enrollment)) return Response.json({ message: "Not found." }, { status: 404 });

  const body = (await request.json().catch(() => null)) as { status?: unknown } | null;
  return forwardToLaravel(request, `/classes/${id}/attendance/${enrollment}`, { method: "PUT", body: { status: body?.status ?? null } });
}
