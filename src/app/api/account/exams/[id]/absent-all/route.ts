import { forwardToLaravel } from "@/lib/account";

/** POST /api/account/exams/{id}/absent-all -> Laravel: everyone with no answer is absent (once the exam has closed). */
export async function POST(request: Request, ctx: RouteContext<"/api/account/exams/[id]/absent-all">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return Response.json({ message: "Not found." }, { status: 404 });

  return forwardToLaravel(request, `/exams/${id}/absent-all`, { body: {} });
}
