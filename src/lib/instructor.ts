// Server only. Reads for the panel pages, with the instructor's token from the cookie.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { TOKEN_COOKIE } from "./auth/cookies";
import { instructorApi } from "./auth/laravel";
import type { AssignmentRow, BatchList, BatchOverview, ClassRow, ExamRow, Fund, FundPaymentPage, MyClasses, StudentPage } from "@/types/batch";
import type { AttendancePage, GradingPage } from "@/types/grading";
import type { Device } from "@/types/instructor";
import type { Earnings } from "@/types/earning";
import type { NotificationPage } from "@/types/notification";
import type { Payouts } from "@/types/payout";
import type { ProfileData } from "@/types/profile";
import type { SupportTicketDetail, TicketPage } from "@/types/support";

/**
 * GET /api/v1/instructor{path} as the signed-in instructor.
 * 401/403 -> signed out (/api/auth/expired); Laravel down or any other error -> null (the page shows "try again").
 */
async function get<T>(path: string): Promise<T | null> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await instructorApi(path, { method: "GET", token });
  if (res.status === 401 || res.status === 403) redirect("/api/auth/expired");
  return res.status === 200 ? (res.data as T) : null;
}

/** The instructor's signed-in devices, this one included (is_current). */
export async function getDevices() {
  return (await get<{ data: Device[] }>("/devices"))?.data ?? null;
}

/** First page of the notification bell (the /notifications page). */
export const getNotifications = () => get<NotificationPage>("/notifications?page=1");

/** The profile page: address, professional details, ID and where payouts go. */
export const getProfileDetails = () => get<ProfileData>("/details");

/** The Earnings page: their share of each batch settlement, newest first, and their balance. */
export const getEarnings = (page: number) => get<Earnings>(`/batch-earnings?page=${page}`);

/** The Payouts page: balance, rules, whether they can ask now, where the money goes, and their requests. */
export const getPayouts = (page: number) => get<Payouts>(`/payouts?page=${page}`);

/** Support: their tickets, newest activity first (`next_page` = older ones). */
export const getTickets = (page: number) => get<TicketPage>(`/support/tickets?page=${page}`);

/**
 * One of their tickets by number (opening it marks support's replies read).
 * "missing" = not theirs / no such ticket (the page shows 404); null = Laravel down.
 */
export async function getTicket(ticketNo: string): Promise<SupportTicketDetail | "missing" | null> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await instructorApi(`/support/tickets/${encodeURIComponent(ticketNo)}`, { method: "GET", token });
  if (res.status === 401 || res.status === 403) redirect("/api/auth/expired");
  if (res.status === 404) return "missing";
  return res.status === 200 ? (res.data.data as SupportTicketDetail) : null;
}

/**
 * A read of one of their batches (or its tabs). "missing" = not theirs / no such batch (the page shows 404);
 * null = Laravel down or not approved (the batch layout shows why). Only 401 signs them out.
 */
async function find<T>(path: string): Promise<T | "missing" | null> {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) redirect("/login");

  const res = await instructorApi(path, { method: "GET", token });
  if (res.status === 401) redirect("/api/auth/expired");
  if (res.status === 404) return "missing";
  return res.status === 200 ? (res.data as T) : null;
}

const batchPath = (code: string, tab = "") => `/batches/${encodeURIComponent(code)}${tab}`;

/** My Batches: the batches they lead, teach in or grade in. */
export const getBatches = () => find<BatchList>("/batches");

/** A batch's Overview (also the header of every tab: cached for one page load). */
export const getBatch = cache(async (code: string) => {
  const res = await find<{ data: BatchOverview }>(batchPath(code));
  return res === "missing" || res === null ? res : res.data;
});

export const getBatchClasses = (code: string) => find<{ data: ClassRow[] }>(batchPath(code, "/classes"));
export const getBatchExams = (code: string) => find<{ data: ExamRow[] }>(batchPath(code, "/exams"));
export const getBatchAssignments = (code: string) => find<{ data: AssignmentRow[] }>(batchPath(code, "/assignments"));

/** Students tab: names and counts, 25 a page, ?search= by name. */
export const getBatchStudents = (code: string, page: number, search: string) =>
  find<StudentPage>(batchPath(code, `/students?${new URLSearchParams({ page: String(page), ...(search ? { search } : {}) })}`));

/** Instructor fund tab: the 4 cards + every settlement, and the payments into the fund (15 a page). */
export const getBatchFund = (code: string) => find<Fund>(batchPath(code, "/fund"));
export const getBatchFundPayments = (code: string, page: number) => find<FundPaymentPage>(batchPath(code, `/fund/payments?page=${page}`));

/** My Classes: upcoming (all) and past (20 a page). */
export const getMyClasses = (page: number) => find<MyClasses>(`/classes?page=${page}`);

const listQuery = (filter: string, search: string, page: number) =>
  new URLSearchParams({ ...(filter !== "all" ? { filter } : {}), ...(search ? { search } : {}), ...(page > 1 ? { page: String(page) } : {}) }).toString();

/** Grading an exam / assignment the admin gave them: its details and every student's answer (50 a page). */
export const getExamGrading = (id: string, filter: string, search: string, page: number) =>
  find<GradingPage>(`/exams/${encodeURIComponent(id)}?${listQuery(filter, search, page)}`);
export const getAssignmentGrading = (id: string, filter: string, search: string, page: number) =>
  find<GradingPage>(`/assignments/${encodeURIComponent(id)}?${listQuery(filter, search, page)}`);

/** Attendance of their own live class: every student with their mark (50 a page). */
export const getClassAttendance = (id: string, filter: string, search: string, page: number) =>
  find<AttendancePage>(`/classes/${encodeURIComponent(id)}/attendance?${listQuery(filter, search, page)}`);
