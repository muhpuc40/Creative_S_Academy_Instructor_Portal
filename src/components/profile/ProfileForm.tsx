"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AuthField } from "@/components/auth/AuthField";
import { Card, FormNote } from "@/components/settings/Card";
import { ClockIcon, CloseIcon } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";
import { sendAccount } from "@/lib/account-client";
import type { FieldErrors } from "@/lib/auth/client";
import { cn } from "@/lib/format";
import type {
  PayoutMethod,
  ProfileData,
  ProfileDetails,
} from "@/types/profile";

type Fields = {
  address: string;
  district: string;
  company: string;
  experience_years: string;
  skills: string;
  teach_subjects: string;
  social_url: string;
  portfolio_url: string;
  demo_url: string;
  id_type: string;
  id_number: string;
  payout_method: PayoutMethod | "";
  payout_provider: string;
  payout_account: string;
  payout_account_name: string;
  payout_branch: string;
};

const METHOD_LABEL: Record<PayoutMethod, { title: string; text: string }> = {
  mfs: { title: "Mobile banking", text: "bKash, Nagad or Rocket" },
  bank: { title: "Bank account", text: "Any bank in Bangladesh" },
};

/** A full web address, like Laravel's url:http,https rule. */
const WEB_ADDRESS = /^https?:\/\/[^\s.]+\.[^\s]+$/i;

const inputClass = (error?: string) =>
  cn(
    "mt-1.5 block w-full rounded-xl border px-4 text-ink outline-none transition focus:ring-4",
    error
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
      : "border-line focus:border-brand focus:ring-brand/10",
  );

function fieldsFrom(d: ProfileDetails): Fields {
  return {
    address: d.address ?? "",
    district: d.district ?? "",
    company: d.company ?? "",
    experience_years:
      d.experience_years === null ? "" : String(d.experience_years),
    skills: d.skills ?? "",
    teach_subjects: d.teach_subjects ?? "",
    social_url: d.social_url ?? "",
    portfolio_url: d.portfolio_url ?? "",
    demo_url: d.demo_url ?? "",
    id_type: d.id_type ?? "",
    id_number: d.id_number ?? "",
    payout_method: d.payout_method ?? "",
    payout_provider: d.payout_provider ?? "",
    payout_account: d.payout_account ?? "",
    payout_account_name: d.payout_account_name ?? "",
    payout_branch: d.payout_branch ?? "",
  };
}

/**
 * The instructor's profile: where they live, their work and teaching, their ID and where the money goes.
 * Everything is required and saved at once (Laravel checks it all again). The ID file is needed the
 * first time; after that only to replace the one on file.
 */
export function ProfileForm({ data }: { data: ProfileData }) {
  const router = useRouter();
  const { options } = data;
  const fileRef = useRef<HTMLInputElement>(null);
  const [fields, setFields] = useState<Fields>(() => fieldsFrom(data.details));
  const [file, setFile] = useState<File | null>(null);
  const [hasFile, setHasFile] = useState(data.details.has_id_document);
  const [fileVersion, setFileVersion] = useState(0); // bumped after a save, so the preview loads the new file
  const [complete, setComplete] = useState(data.complete);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const set =
    (name: keyof Fields) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) =>
      setFields((f) => ({ ...f, [name]: e.target.value }));

  const pickMethod = (method: PayoutMethod) =>
    // a bKash/Nagad/Rocket name is not a bank name (and back), so the provider starts empty
    setFields((f) =>
      f.payout_method === method
        ? f
        : { ...f, payout_method: method, payout_provider: "" },
    );

  const fileTypes = options.id_file_types
    .filter((t) => t !== "jpeg")
    .map((t) => t.toUpperCase())
    .join(", "); // jpeg = jpg
  const maxMb = Math.round(options.id_file_max_kb / 1024);

  const chooseFile = (picked: File | undefined) => {
    setErrors((e) =>
      Object.fromEntries(
        Object.entries(e).filter(([k]) => k !== "id_document"),
      ),
    );
    if (!picked) return setFile(null);
    const ext = picked.name.split(".").pop()?.toLowerCase() ?? "";
    if (!options.id_file_types.includes(ext)) {
      if (fileRef.current) fileRef.current.value = "";
      return setErrors((e) => ({
        ...e,
        id_document: `Use a ${fileTypes} file.`,
      }));
    }
    if (picked.size > options.id_file_max_kb * 1024) {
      if (fileRef.current) fileRef.current.value = "";
      return setErrors((e) => ({
        ...e,
        id_document: `The file must be ${maxMb} MB or smaller.`,
      }));
    }
    setFile(picked);
  };

  /** The same rules as Laravel, so most mistakes show before sending. */
  const check = (): FieldErrors => {
    const e: FieldErrors = {};
    const need = (name: keyof Fields, message: string) => {
      if (!fields[name].trim()) e[name] = message;
    };
    need("address", "Enter your address.");
    need("district", "Enter your district.");
    need("company", "Enter where you work (or Freelancer).");
    const years = fields.experience_years.trim();
    if (!years) e.experience_years = "Enter your years of experience.";
    else if (!/^\d+$/.test(years) || Number(years) > 60)
      e.experience_years = "Enter a whole number from 0 to 60.";
    need("skills", "List your main skills.");
    need("teach_subjects", "Tell us what you'd like to teach.");
    const link = (
      name: "social_url" | "portfolio_url" | "demo_url",
      required: boolean,
    ) => {
      const value = fields[name].trim();
      if (!value) {
        if (required) e[name] = "Enter a link to your profile.";
      } else if (!WEB_ADDRESS.test(value))
        e[name] = "Use a full web address (https://...).";
    };
    link("social_url", true);
    link("portfolio_url", false);
    link("demo_url", false);
    need("id_type", "Choose the type of ID.");
    need("id_number", "Enter the ID number.");
    if (!hasFile && !file) e.id_document = "Upload a photo or scan of your ID.";
    if (!fields.payout_method)
      e.payout_method = "Choose how you want to be paid.";
    else {
      need(
        "payout_provider",
        fields.payout_method === "mfs"
          ? "Choose bKash, Nagad or Rocket."
          : "Enter the bank name.",
      );
      need(
        "payout_account",
        fields.payout_method === "mfs"
          ? "Enter the mobile number."
          : "Enter the account number.",
      );
      need("payout_account_name", "Enter the name on the account.");
      if (fields.payout_method === "bank")
        need("payout_branch", "Enter the branch name.");
    }
    return e;
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setNote(null);
    const found = check();
    setErrors(found);
    if (Object.keys(found).length) {
      setNote({ ok: false, text: "Please fix the fields marked in red." });
      return;
    }

    setBusy(true);
    const form = new FormData();
    for (const [name, value] of Object.entries(fields))
      form.set(name, value.trim());
    if (fields.payout_method !== "bank") form.set("payout_branch", "");
    if (file) form.set("id_document", file);

    const result = await sendAccount<ProfileData>("details", "POST", form);
    setBusy(false);
    if (!result.ok) {
      setErrors(result.errors);
      setNote({
        ok: false,
        text:
          result.status === 422
            ? "Please fix the fields marked in red."
            : result.message,
      });
      return;
    }

    setErrors({});
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
    setHasFile(result.data.details.has_id_document);
    if (file) setFileVersion((v) => v + 1);
    setComplete(result.data.complete);
    setFields(fieldsFrom(result.data.details));
    setNote({ ok: true, text: "Profile saved." });
    router.refresh(); // the dashboard notice and the Payouts page read the new state
  };

  const method = fields.payout_method;

  return (
    <form onSubmit={save} noValidate className="space-y-6">
      {!complete && <IncompleteBanner />}

      {/* one full-width card with their details; under it Payment details and Identity, the same height */}
      <Card
        title="Your details"
        subtitle="Where you live, your work and what you'd like to teach.">
        <div className="space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Personal
            </p>
            <div className="grid gap-4 lg:grid-cols-3">
              <AuthField
                label="Address"
                name="address"
                value={fields.address}
                onChange={set("address")}
                error={errors.address}
                maxLength={500}
                autoComplete="street-address"
                placeholder="e.g. House 12, Road 3, GEC"
                className="lg:col-span-2"
              />
              <AuthField
                label="District"
                name="district"
                value={fields.district}
                onChange={set("district")}
                error={errors.district}
                maxLength={60}
                placeholder="e.g. Chattogram"
              />
            </div>
          </div>

          <div className="space-y-4 border-t border-line pt-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Professional
            </p>
            <div className="grid gap-4 lg:grid-cols-2">
              <AuthField
                label="Years of experience"
                name="experience_years"
                type="number"
                inputMode="numeric"
                min={0}
                max={60}
                value={fields.experience_years}
                onChange={set("experience_years")}
                error={errors.experience_years}
              />
              <AuthField
                label="Company"
                name="company"
                value={fields.company}
                onChange={set("company")}
                error={errors.company}
                maxLength={120}
                placeholder="e.g. ABC Technologies"
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <TextArea
                label="Skills"
                name="skills"
                value={fields.skills}
                onChange={set("skills")}
                error={errors.skills}
                maxLength={1000}
                rows={3}
                placeholder="e.g. Photoshop, CLO3D, Fabric Design, AutoCad"
              />
              <TextArea
                label="What you'd like to teach"
                name="teach_subjects"
                value={fields.teach_subjects}
                onChange={set("teach_subjects")}
                error={errors.teach_subjects}
                maxLength={1000}
                rows={3}
                placeholder="e.g. Industrial Pattern Making & CAD Technology"
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              <AuthField
                label="LinkedIn or Facebook profile"
                name="social_url"
                type="url"
                value={fields.social_url}
                onChange={set("social_url")}
                error={errors.social_url}
                maxLength={255}
                placeholder="https://"
              />
              <AuthField
                label="Portfolio (optional)"
                name="portfolio_url"
                type="url"
                value={fields.portfolio_url}
                onChange={set("portfolio_url")}
                error={errors.portfolio_url}
                maxLength={255}
                placeholder="https://"
              />
              <AuthField
                label="Demo class video (optional)"
                name="demo_url"
                type="url"
                value={fields.demo_url}
                onChange={set("demo_url")}
                error={errors.demo_url}
                maxLength={255}
                placeholder="https://"
              />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Payment details" subtitle="Where we send your payouts.">
          <div className="space-y-4">
            <fieldset>
              <legend className="text-sm font-medium text-ink">
                Get paid by
              </legend>
              <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                {options.payout_methods.map((m) => (
                  <label
                    key={m}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition",
                      method === m
                        ? "border-brand bg-soft/60"
                        : "border-line hover:border-brand/40",
                    )}>
                    <input
                      type="radio"
                      name="payout_method"
                      value={m}
                      checked={method === m}
                      onChange={() => pickMethod(m)}
                      className="mt-1 accent-brand"
                    />
                    <span>
                      <span className="block text-sm font-medium text-ink">
                        {METHOD_LABEL[m].title}
                      </span>
                      <span className="block text-xs text-muted">
                        {METHOD_LABEL[m].text}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              {errors.payout_method && (
                <p className="mt-1.5 text-xs text-red-600">
                  {errors.payout_method}
                </p>
              )}
            </fieldset>

            {method === "mfs" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Provider"
                  name="payout_provider"
                  value={fields.payout_provider}
                  onChange={set("payout_provider")}
                  error={errors.payout_provider}>
                  <option value="">Choose…</option>
                  {options.mfs_providers.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
                <AuthField
                  label="Mobile number"
                  name="payout_account"
                  inputMode="tel"
                  value={fields.payout_account}
                  onChange={set("payout_account")}
                  error={errors.payout_account}
                  maxLength={60}
                  placeholder="01XXXXXXXXX"
                />
                <AuthField
                  className="sm:col-span-2"
                  label="Account name"
                  name="payout_account_name"
                  value={fields.payout_account_name}
                  onChange={set("payout_account_name")}
                  error={errors.payout_account_name}
                  maxLength={120}
                  placeholder="The name the account is registered in."
                />
              </div>
            )}

            {method === "bank" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <AuthField
                  label="Bank name"
                  name="payout_provider"
                  value={fields.payout_provider}
                  onChange={set("payout_provider")}
                  error={errors.payout_provider}
                  maxLength={60}
                  placeholder="e.g. Dutch-Bangla Bank"
                />
                <AuthField
                  label="Branch"
                  name="payout_branch"
                  value={fields.payout_branch}
                  onChange={set("payout_branch")}
                  error={errors.payout_branch}
                  maxLength={100}
                />
                <AuthField
                  label="Account number"
                  name="payout_account"
                  value={fields.payout_account}
                  onChange={set("payout_account")}
                  error={errors.payout_account}
                  maxLength={60}
                />
                <AuthField
                  label="Account holder"
                  name="payout_account_name"
                  value={fields.payout_account_name}
                  onChange={set("payout_account_name")}
                  error={errors.payout_account_name}
                  maxLength={120}
                />
              </div>
            )}
          </div>
        </Card>

        <Card
          title="Identity"
          subtitle="Your ID is only visible to you and admins.">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="ID type"
                name="id_type"
                value={fields.id_type}
                onChange={set("id_type")}
                error={errors.id_type}>
                <option value="">Choose…</option>
                {Object.entries(options.id_types).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
              <AuthField
                label="ID number"
                name="id_number"
                value={fields.id_number}
                onChange={set("id_number")}
                error={errors.id_number}
                maxLength={30}
              />
            </div>
            <div>
              <p className="text-sm font-medium text-ink">
                Photo or scan of your ID
              </p>
              {(file || hasFile) && (
                <IdPreview
                  key={fileVersion}
                  file={file}
                  version={fileVersion}
                  onDrop={() => chooseFile(undefined)}
                />
              )}
              {/* the button, with the file rules (or the error) beside it */}
              <div className="mt-2 flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={() => fileRef.current?.click()}>
                  {hasFile || file ? "Replace file" : "Choose file"}
                </Button>
                {errors.id_document ? (
                  <p className="text-xs text-red-600">{errors.id_document}</p>
                ) : (
                  <p className="text-xs text-muted">
                    {fileTypes}, up to {maxMb} MB.
                    {hasFile && (
                      <span className="block">
                        A new file replaces the one on record.
                      </span>
                    )}
                  </p>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept={options.id_file_types.map((t) => `.${t}`).join(",")}
                className="hidden"
                onChange={(e) => chooseFile(e.target.files?.[0])}
              />
            </div>
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save profile"}
        </Button>
        <FormNote note={note} />
      </div>
    </form>
  );
}

/** Until every field is filled in. Nothing is shown once the profile is complete. */
function IncompleteBanner() {
  return (
    <p
      role="status"
      className="flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
      <ClockIcon className="size-5 shrink-0" /> Fill in everything below. You
      need a complete profile to ask for a payout.
    </p>
  );
}

/**
 * The ID inside the Identity card: a file just chosen (not saved yet, with ✕ to drop it), or the one on
 * record (loaded from /api/account/details/document; `version` changes after a save, and the parent's
 * key={version} starts it fresh). A photo shows as is;
 * a PDF can't be drawn safely in the page (the file is served sandboxed), so it shows as a file tile that
 * opens in a new tab.
 */
function IdPreview({
  file,
  version,
  onDrop,
}: {
  file: File | null;
  version: number;
  onDrop: () => void;
}) {
  const [notImage, setNotImage] = useState(false);
  const isPdf = file
    ? file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf")
    : notImage;

  // a chosen photo shows at once from a temporary browser URL, freed when it changes
  const localUrl = useMemo(
    () => (file && !isPdf ? URL.createObjectURL(file) : null),
    [file, isPdf],
  );
  useEffect(
    () => () => void (localUrl && URL.revokeObjectURL(localUrl)),
    [localUrl],
  );
  const src = file ? localUrl : `/api/account/details/document?v=${version}`;

  return (
    <div className="relative mt-1.5 overflow-hidden rounded-xl border border-line bg-soft/60">
      {isPdf ? (
        <a
          href={file ? undefined : "/api/account/details/document"}
          target="_blank"
          rel="noopener"
          className={cn(
            "flex items-center gap-3 p-4",
            !file && "hover:bg-soft",
          )}>
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-red-50 text-xs font-bold text-red-600">
            PDF
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-ink">
              {file ? file.name : "ID document (PDF)"}
            </span>
            <span className="block text-xs text-muted">
              {file ? "PDF" : "Opens in a new tab"}
            </span>
          </span>
        </a>
      ) : (
        src && (
          // eslint-disable-next-line @next/next/no-img-element -- a private file streamed through this site, not a static image
          <img
            src={src}
            alt="Your ID"
            onError={() => !file && setNotImage(true)}
            // on a fresh page load the file can fail before React listens for onError: check once it's attached
            ref={(img) => {
              if (img && !file && img.complete && img.naturalWidth === 0)
                setNotImage(true);
            }}
            className="mx-auto max-h-60 w-auto object-contain"
          />
        )
      )}
      {file && (
        <button
          type="button"
          onClick={onDrop}
          className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-muted shadow-sm hover:text-red-600"
          aria-label="Don't use this file">
          <CloseIcon className="size-4" />
        </button>
      )}
      {file && (
        <p className="border-t border-line bg-white px-3 py-1.5 text-xs text-muted">
          New file, saved when you save your profile.
        </p>
      )}
    </div>
  );
}

type TextAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  name: string;
  error?: string;
};

function TextArea({ label, name, error, className, ...props }: TextAreaProps) {
  const id = `profile-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        className={cn(inputClass(error), "py-3")}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  name: string;
  error?: string;
};

function Select({ label, name, error, children, ...props }: SelectProps) {
  const id = `profile-${name}`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <select
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        className={cn(inputClass(error), "h-12 bg-white")}
        {...props}>
        {children}
      </select>
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}
