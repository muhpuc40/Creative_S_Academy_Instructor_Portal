// Grading an exam / assignment and a live class's attendance (Laravel GET /api/v1/instructor/exams/{id},
// /assignments/{id}, /classes/{id}/attendance). Students come with their name only.

export type ResultStatus = "submitted" | "graded" | "absent";

export type GradingRow = {
  enrollment_id: number;
  name: string;
  /** null = nothing sent and nothing marked yet */
  result: {
    id: number;
    status: ResultStatus;
    submitted_at: string | null;
    is_late: boolean;
    has_file: boolean;
    file_name: string | null;
    marks: number | null;
    feedback: string | null;
    graded_at: string | null;
    /** "Tanvir Ahmed (Instructor)" / "Shahriar (Admin)" */
    graded_by: string | null;
  } | null;
};

export type GradingFilter = "all" | "to_mark" | "graded" | "absent" | "missing";

export type GradingPage = {
  work: {
    id: number;
    kind: "exam" | "assignment";
    title: string;
    module: string | null;
    batch: { code: string; name: string; course: string | null };
    status: string;
    total_marks: number;
    instruction: string | null;
    starts_at: string | null;
    ends_at: string | null;
    pass_marks: number | null;
    result_published: boolean | null;
    assigned_at: string | null;
    due_at: string | null;
    allow_late: boolean | null;
    /** the exam paper / the assignment's brief file */
    has_file: boolean;
    /** takes no more answers (an exam: absent can be marked) */
    closed: boolean;
  };
  counts: { students: number; to_mark: number; graded: number; absent: number; late: number; missing: number };
  filters: GradingFilter[];
  data: GradingRow[];
  meta: { current_page: number; last_page: number; total: number };
};

