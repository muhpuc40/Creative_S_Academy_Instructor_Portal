import { forwardFile } from "@/lib/account";

/** GET /api/account/exams/{id}/paper -> Laravel: the exam paper of an exam they grade (private, passed on as is). */
export async function GET(_request: Request, ctx: RouteContext<"/api/account/exams/[id]/paper">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return new Response("Not found.", { status: 404 });

  return forwardFile(`/exams/${id}/paper`);
}
