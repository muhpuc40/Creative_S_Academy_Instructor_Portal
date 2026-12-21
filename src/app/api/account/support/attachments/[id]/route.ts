import { forwardFile } from "@/lib/account";

/** GET /api/account/support/attachments/{id}   a file from one of the instructor's own tickets */
export async function GET(_request: Request, ctx: RouteContext<"/api/account/support/attachments/[id]">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return new Response("Not found.", { status: 404 });

  return forwardFile(`/support/attachments/${id}`);
}
