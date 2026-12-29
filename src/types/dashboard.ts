// The dashboard (Laravel GET /api/v1/instructor/home).

/** One of their own classes that isn't over yet, in any of their batches. */
export type UpcomingClass = {
  id: number;
  title: string | null;
  /** false = a recorded video */
  live: boolean;
  starts_at: string;
  ends_at: string;
  /** live, and the admin added the meeting link: Start class */
  has_link: boolean;
  batch: { code: string; name: string };
};

/** A combo (on sale now) or a published course on the main website. */
export type ShareItem = {
  type: "course" | "combo";
  id: number;
  title: string;
  /** page on the main website: "/courses/web-dev" or "/combos/web-pack" */
  path: string;
  thumbnail: string | null;
  /** what a student pays now */
  price: number;
  /** the price before the discount; null = no discount */
  old_price: number | null;
  /** combos only */
  course_count: number | null;
  ends_at: string | null;
};

export type Home = { classes: UpcomingClass[]; share: ShareItem[] };
