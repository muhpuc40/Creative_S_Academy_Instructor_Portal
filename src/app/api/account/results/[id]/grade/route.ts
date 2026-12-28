import { forwardToLaravel } from "@/lib/account";

/** PATCH /api/account/results/{id}/grade { marks, feedback } -> Laravel: marks for a student's answer (an exam or assignment they grade). */
export async function PATCH(request: Request, ctx: RouteContext<"/api/account/results/[id]/grade">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found." }, { status: 404 });

  const body = (await request.json().catch(() => null)) as { marks?: unknown; feedback?: unknown } | null;
  return forwardToLaravel(request, `/results/${id}/grade`, { method: "PATCH", body: { marks: body?.marks ?? null, feedback: body?.feedback ?? null } });
}
