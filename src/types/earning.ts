// The Earnings page (Laravel GET /api/v1/instructor/batch-earnings).

/** Their share of one settlement of a batch's fund. The class counts are those of that day. */
export type EarningRow = {
  id: number;
  amount: number;
  live_count: number;
  recorded_count: number;
  batch: { name: string | null; code: string | null; course: string | null };
  /** on hold until available_at, then in their balance */
  status: "on_hold" | "available";
  available_at: string | null;
  /** written by the admin who settled the batch */
  note: string | null;
  created_at: string;
};

export type Earnings = {
  summary: { earned: number; shares: number; batches: number };
  /** the same numbers as the Payouts page */
  balance: { on_hold: number; available: number; requested: number; paid: number };
  data: EarningRow[];
  meta: { current_page: number; last_page: number; total: number };
};
