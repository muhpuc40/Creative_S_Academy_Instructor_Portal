import { forwardFile } from "@/lib/account";

/** GET /api/account/assignments/{id}/file -> Laravel: the brief file of an assignment they grade (private, passed on as is). */
export async function GET(_request: Request, ctx: RouteContext<"/api/account/assignments/[id]/file">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return new Response("Not found.", { status: 404 });

  return forwardFile(`/assignments/${id}/file`);
}
