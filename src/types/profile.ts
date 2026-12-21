// The profile page (Laravel GET/POST /api/v1/instructor/details).

export type PayoutMethod = "mfs" | "bank";

export type ProfileDetails = {
  address: string | null;
  district: string | null;
  company: string | null;
  skills: string | null;
  experience_years: number | null;
  /** what they want to teach */
  teach_subjects: string | null;
  social_url: string | null;
  portfolio_url: string | null;
  /** a sample class / teaching video */
  demo_url: string | null;
  id_type: string | null;
  id_number: string | null;
  /** an ID scan is on file (the file itself is only opened through /api/account/details/document) */
  has_id_document: boolean;
  payout_method: PayoutMethod | null;
  payout_provider: string | null;
  payout_account: string | null;
  payout_account_name: string | null;
  payout_branch: string | null;
};

export type ProfileOptions = {
  /** nid -> "National ID (NID)", passport -> "Passport" */
  id_types: Record<string, string>;
  /** the methods turned on in the admin's Payout Settings */
  payout_methods: PayoutMethod[];
  mfs_providers: string[];
  id_file_types: string[];
  id_file_max_kb: number;
};

export type ProfileData = { complete: boolean; details: ProfileDetails; options: ProfileOptions };
