import type { Approval } from "@/types/auth";

/** Instead of the Earnings / Payouts page until an admin has approved the account. */
export function NotApproved({ approval, what }: { approval: Approval; what: "earnings" | "payouts" }) {
  return (
    <p className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">
      {approval === "pending"
        ? `Your account is under review. Your ${what} show up here once it's approved.`
        : `Your sign-up wasn't approved, so there are no ${what}. If you think this is a mistake, please contact Support.`}
    </p>
  );
}
