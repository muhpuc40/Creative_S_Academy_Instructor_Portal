// Support tickets (Laravel /api/v1/instructor/support/*). The same shapes as the student site.

export type TicketStatus = "open" | "answered" | "closed";

/** A file on a support message; `id` downloads through /api/account/support/attachments/{id}. */
export type TicketAttachment = { id: number; name: string; mime: string; size: number; is_image: boolean };

/** One message of a ticket: the instructor's own (from "user") or support's (from "admin"). */
export type TicketMessage = {
  id: number;
  from: "user" | "admin";
  /** "You", or the admin's name */
  author: string;
  message: string;
  created_at: string;
  attachments: TicketAttachment[];
};

/** A support ticket in the list. open = waiting for support, answered = support replied. */
export type SupportTicket = {
  ticket_no: string;
  subject: string;
  status: TicketStatus;
  status_label: string;
  last_reply_at: string;
  last_reply_by: "user" | "admin";
  /** support replied since the instructor last opened it */
  unread: boolean;
  created_at: string;
};

export type SupportTicketDetail = SupportTicket & { closed_at: string | null; messages: TicketMessage[] };

export type TicketPage = { data: SupportTicket[]; next_page: number | null; unread: number };
