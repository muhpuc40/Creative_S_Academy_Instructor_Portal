import { forwardFile } from "@/lib/account";

/** GET /api/account/results/{id}/file -> Laravel: a student's answer file (an exam or assignment they grade) (private, passed on as is). */
export async function GET(_request: Request, ctx: RouteContext<"/api/account/results/[id]/file">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return new Response("Not found.", { status: 404 });

  return forwardFile(`/results/${id}/file`);
}
