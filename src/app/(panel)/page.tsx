import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadError, PageTitle } from "@/components/panel/PageTitle";
import { LinkButton } from "@/components/ui/Button";
import { ClockIcon, LockIcon, UserIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { getMe, type Me } from "@/lib/auth/session";
import { cn, firstName } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

/** Home of the panel: the instructor's profile as students see it, and their batches (assigned by an admin). */
export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-white" aria-hidden />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const me = await getMe();
  if (!me) return <LoadError />;

  return (
    <div className="space-y-6">
      <PageTitle title={`Hi, ${firstName(me.instructor.name)}`} subtitle="Your instructor account at a glance." />
      {!me.profileComplete && <ProfileNotice />}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <ProfileSummary me={me} />
        <StatusCard approval={me.approval} />
      </div>
    </div>
  );
}

const STATUS = {
  pending: {
    icon: ClockIcon,
    tone: "bg-amber-50 text-amber-700",
    title: "Your account is under review",
    text: "We check every new instructor. Once you're approved, we'll email you and an admin can assign you to batches.",
  },
  rejected: {
    icon: LockIcon,
    tone: "bg-red-50 text-red-600",
    title: "Your sign-up wasn't approved",
    text: "If you think this is a mistake, please contact us.",
  },
  approved: {
    icon: ClockIcon,
    tone: "bg-soft text-brand-purple",
    title: "Your batches",
    text: "An admin assigns you to batches. Once assigned, your batches, classes and students show up here.",
  },
} as const;

/** Waiting for an admin, not approved, or (approved) where the batches will show. */
function StatusCard({ approval }: { approval: Me["approval"] }) {
  const status = STATUS[approval];
  const Icon = status.icon;
  return (
    <section className="flex gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", status.tone)}>
        <Icon className="size-5" />
      </span>
      <div>
        <h3 className="font-semibold text-ink">{status.title}</h3>
        <p className="mt-1 text-sm text-muted">{status.text}</p>
      </div>
    </section>
  );
}

/** Photo, name and title as students see them on a batch, with a nudge to fill in what's missing. */
function ProfileSummary({ me }: { me: Me }) {
  const { instructor, profile } = me;
  const missing = !instructor.avatar || !profile.designation;

  return (
    <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <span className="bg-brand-gradient grid size-14 shrink-0 place-items-center overflow-hidden rounded-full text-lg font-semibold uppercase text-white">
          {/* eslint-disable-next-line @next/next/no-img-element -- photos come from the Laravel host */}
          {instructor.avatar ? <img src={instructor.avatar} alt="" className="size-full object-cover" /> : instructor.name.trim().charAt(0)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{instructor.name}</p>
          <p className="truncate text-sm text-muted">{profile.designation ?? "No title yet"}</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-muted">
        {missing ? "Students see your name, photo and title on your batches. Add what's missing in Settings." : "This is how students see you on your batches."}
      </p>
      <LinkButton href={routes.settings} variant={missing ? "primary" : "outline"} size="sm" className="mt-4">
        {missing ? "Add in Settings" : "Edit profile"}
      </LinkButton>
    </section>
  );
}

/** Until the profile page is filled in: payouts need it. */
function ProfileNotice() {
  return (
    <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-amber-700">
        <UserIcon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-ink">Complete your profile</h3>
        <p className="mt-1 text-sm text-muted">Add your address, your work, your ID and where we should send your money. You need it to get paid.</p>
      </div>
      <LinkButton href={routes.profile} size="sm">
        Complete profile
      </LinkButton>
    </section>
  );
}
