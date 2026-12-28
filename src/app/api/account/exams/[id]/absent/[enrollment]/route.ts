import { forwardToLaravel } from "@/lib/account";

/** POST /api/account/exams/{id}/absent/{enrollment} -> Laravel: one student with no answer is absent (once the exam has closed). */
export async function POST(request: Request, ctx: RouteContext<"/api/account/exams/[id]/absent/[enrollment]">) {
  const { id, enrollment } = await ctx.params;
  if (!/^\d+$/.test(id) || !/^\d+$/.test(enrollment)) return Response.json({ message: "Not found." }, { status: 404 });

  return forwardToLaravel(request, `/exams/${id}/absent/${enrollment}`, { body: {} });
}
