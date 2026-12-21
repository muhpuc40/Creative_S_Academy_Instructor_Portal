import { forwardToLaravel } from "@/lib/account";

const TEXT_FIELDS = [
  "address",
  "district",
  "company",
  "experience_years",
  "skills",
  "teach_subjects",
  "social_url",
  "portfolio_url",
  "demo_url",
  "id_type",
  "id_number",
  "payout_method",
  "payout_provider",
  "payout_account",
  "payout_account_name",
  "payout_branch",
] as const;

/**
 * POST /api/account/details (multipart) -> Laravel POST details: the Complete profile form.
 * Only the known fields are passed on: the text fields and the ID file (id_document, needed the
 * first time; afterwards only to replace the one on file).
 */
export async function POST(request: Request) {
  const incoming = await request.formData().catch(() => null);
  if (!incoming) return Response.json({ message: "Something went wrong. Please try again." }, { status: 400 });

  const form = new FormData();
  for (const field of TEXT_FIELDS) {
    const value = incoming.get(field);
    if (typeof value === "string") form.set(field, value);
  }
  const file = incoming.get("id_document");
  if (file instanceof File && file.size > 0) form.set("id_document", file, file.name);

  return forwardToLaravel(request, "/details", { form });
}
