// The Payouts page (Laravel GET/POST /api/v1/instructor/payouts).

export type PayoutStatus = "requested" | "paid" | "rejected" | "cancelled";

/** Why a request can't be made now (reason_text says it in words). */
export type PayoutReason = "open_request" | "no_payment_details" | "below_minimum";

export type PayoutSummary = {
  earned: number;
  /** how many batches it came from */
  batches: number;
  on_hold: number;
  /** their shares of batch funds past the hold - payouts asked for or paid */
  available: number;
  requested: number;
  paid: number;
  minimum: number;
  /** payouts are multiples of this (100) */
  step: number;
  /** the most they can ask for now: available rounded down to the step */
  max_request: number;
  payout_day: number;
  open_request: number | null;
  can_request: boolean;
  reason: PayoutReason | null;
  reason_text: string | null;
};

export type PaymentDetails = {
  complete: boolean;
  payout_method: "mfs" | "bank" | null;
  payout_provider: string | null;
  payout_account: string | null;
  payout_account_name: string | null;
  payout_branch: string | null;
};

export type PayoutRow = {
  id: number;
  amount: number;
  status: PayoutStatus;
  requested_at: string | null;
  paid_at: string | null;
  /** reference of the money sent */
  trx_id: string | null;
  /** the admin's note when paying */
  note: string | null;
  rejected_at: string | null;
  reject_reason: string | null;
  cancelled_at: string | null;
  /** the account a paid payout went to, as it was that day */
  sent_to: { provider: string | null; account: string } | null;
};

export type Payouts = {
  summary: PayoutSummary;
  payment_details: PaymentDetails;
  data: PayoutRow[];
  meta: { current_page: number; last_page: number; total: number };
};
