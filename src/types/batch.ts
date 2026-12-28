// My Batches, a batch's tabs and My Classes (Laravel GET /api/v1/instructor/batches..., /classes).

export type BatchStatus = "upcoming" | "running" | "completed" | "cancelled";
export type ClassStatus = "scheduled" | "held" | "cancelled" | "rescheduled";

/** What a batch is: the list card and the batch page header. */
export type BatchCard = {
  code: string;
  name: string;
  course: string | null;
  status: BatchStatus;
  start_date: string | null;
  approx_end_date: string | null;
};

export type BatchListItem = BatchCard & {
  /** they are the batch's main instructor (else they teach or grade there) */
  lead: boolean;
  students: number;
  /** their classes here, not cancelled */
  classes: number;
  /** their recorded classes that started + live classes held */
  taught: number;
  /** % of students at their ended live classes; null = nothing to count yet */
  attendance: number | null;
  /** answers waiting for their marks */
  to_grade: number;
};

export type BatchList = {
  summary: { batches: number; running: number; students: number; taught: number; attendance: number | null; to_grade: number };
  data: BatchListItem[];
};

export type BatchOverview = BatchCard & {
  lead: boolean;
  main_instructor: string | null;
  counts: {
    students: number;
    classes_held: number;
    classes: number;
    my_classes: number;
    my_exams: number;
    my_assignments: number;
    to_grade: number;
  };
  /** the batch's next live class (anyone's) */
  next_class: { starts_at: string; ends_at: string; title: string | null; instructor: string | null; mine: boolean } | null;
};

export type ClassRow = {
  id: number;
  /** its place in the batch's schedule (Class schedule tab only) */
  number?: number;
  starts_at: string;
  ends_at: string;
  duration_minutes: number;
  module: string | null;
  title: string | null;
  type: "live" | "recorded" | null;
  status: ClassStatus;
  /** the class has ended */
  over: boolean;
  instructor: string | null;
  mine: boolean;
  /** live classes: meet | zoom | discord | other */
  platform: string | null;
  /** live classes: the recording's name once the admin adds it */
  recording: string | null;
  /** their own live class with a meeting link: Start class */
  has_link: boolean;
  /** their own live class that started: present + late */
  attended: number | null;
  /** My Classes only */
  batch?: { code: string; name: string; course: string | null };
};

export type ExamRow = {
  id: number;
  title: string;
  module: string | null;
  starts_at: string;
  ends_at: string;
  duration_minutes: number;
  total_marks: number;
  pass_marks: number;
  has_paper: boolean;
  result_published: boolean;
  status: "scheduled" | "running" | "finished" | "cancelled";
  answers: number;
  unmarked: number;
};

export type AssignmentRow = {
  id: number;
  title: string;
  module: string | null;
  assigned_at: string;
  due_at: string;
  total_marks: number;
  has_file: boolean;
  allow_late: boolean;
  status: "draft" | "published" | "closed";
  submissions: number;
  unmarked: number;
};

/** Students tab: the name and counts only, never contact details. */
export type StudentRow = {
  name: string;
  progress: number;
  completed: boolean;
  attendance: { attended: number; possible: number; percent: number | null };
  assignments: number;
  exams: number;
};

export type StudentPage = {
  totals: { live_classes: number; assignments: number; exams: number };
  data: StudentRow[];
  meta: { current_page: number; last_page: number; total: number };
};

/** Instructor fund tab: the same as the admin's batch page. */
export type Fund = {
  cards: { received: number; payments: number; ready: number; settled: number; on_hold: number };
  settlements: {
    date: string;
    note: string | null;
    total: number;
    settled_by: string | null;
    shares: { instructor: string; mine: boolean; amount: number; recorded: number; live: number; status: "on_hold" | "available"; available_at: string | null }[];
  }[];
};

export type FundPaymentPage = {
  data: { paid_on: string; order_no: string | null; student: string | null; payment: number; installment: string | null; amount: number; rate_percent: number }[];
  meta: { current_page: number; last_page: number; total: number };
};

export type MyClasses = {
  upcoming: ClassRow[];
  past: ClassRow[];
  meta: { current_page: number; last_page: number; total: number };
};
