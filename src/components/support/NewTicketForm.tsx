"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthField, AuthNotice } from "@/components/auth/AuthField";
import { Button } from "@/components/ui/Button";
import { routes } from "@/config/site";
import { cn } from "@/lib/format";
import { fieldError, sendAccount } from "@/lib/account-client";
import { MAX_MESSAGE, MAX_SUBJECT } from "@/lib/support/files";
import type { SupportTicketDetail } from "@/types/support";
import { FilePicker } from "./FilePicker";

/** Subject, message and up to 3 files. On success, opens the new ticket. */
export function NewTicketForm() {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [fileNote, setFileNote] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setNote(null);

    const form = new FormData();
    form.set("subject", subject);
    form.set("message", message);
    files.forEach((file) => form.append("attachments[]", file));

    const result = await sendAccount<{ data: SupportTicketDetail }>(
      "support/tickets",
      "POST",
      form,
    );
    if (!result.ok) {
      setBusy(false);
      setErrors(result.errors);
      setNote(
        Object.keys(result.errors).length
          ? "Please check the form."
          : result.message,
      );
      return;
    }
    router.push(routes.ticket(result.data.data.ticket_no));
  };

  const messageError = fieldError(errors, "message");
  const filesError = fieldError(errors, "attachments") ?? fileNote ?? undefined;

  return (
    <form
      onSubmit={submit}
      className="space-y-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
      {note && <AuthNotice>{note}</AuthNotice>}

      <AuthField
        label="Subject"
        name="subject"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        error={fieldError(errors, "subject")}
        placeholder="Briefly describe your issue"
        maxLength={MAX_SUBJECT}
        required
      />

      <div>
        <label
          htmlFor="ticket-message"
          className="text-sm font-medium text-ink">
          Message
        </label>
        <textarea
          id="ticket-message"
          name="message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={MAX_MESSAGE}
          required
          placeholder="Please explain your issue or question in detail. Include any relevant information that may help our support team assist you."
          aria-invalid={messageError ? true : undefined}
          className={cn(
            "mt-1.5 block w-full rounded-xl border bg-transparent px-4 py-3 text-ink outline-none transition focus:ring-4",
            messageError
              ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
              : "border-line focus:border-brand focus:ring-brand/10",
          )}
        />
        {messageError && (
          <p className="mt-1.5 text-xs text-red-600">{messageError}</p>
        )}
      </div>

      <div>
        <FilePicker
          files={files}
          onChange={setFiles}
          onProblem={setFileNote}
          disabled={busy}
        />
        {filesError && (
          <p className="mt-2 text-xs text-red-600">{filesError}</p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(routes.support)}
          disabled={busy}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? "Sending…" : "Send ticket"}
        </Button>
      </div>
    </form>
  );
}
