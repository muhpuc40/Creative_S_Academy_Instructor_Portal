import type { Metadata } from "next";
import { Suspense } from "react";
import { MiniCalendar } from "@/components/dashboard/MiniCalendar";
import { ShareCourses } from "@/components/dashboard/ShareCourses";
import { UpcomingClasses } from "@/components/dashboard/UpcomingClasses";
import { LoadError, PageTitle } from "@/components/panel/PageTitle";
import { LinkButton } from "@/components/ui/Button";
import { ClockIcon, LockIcon, UserIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { getMe } from "@/lib/auth/session";
import { cn, firstName } from "@/lib/format";
import { getHome } from "@/lib/instructor";

export const metadata: Metadata = { title: "Dashboard" };

/** Home of the panel: a greeting, their upcoming classes with a calendar, and the courses to share. */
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
      <PageTitle title={`Hi, ${firstName(me.instructor.name)}`} subtitle="Your upcoming classes, and courses to share." />
      {!me.profileComplete && <ProfileNotice />}
      {me.approval === "approved" ? (
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" aria-hidden />}>
          <Home />
        </Suspense>
      ) : (
        <StatusCard approval={me.approval} />
      )}
    </div>
  );
}

async function Home() {
  const home = await getHome();
  if (!home) return <LoadError />;

  return (
    <div className="space-y-8">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <UpcomingClasses classes={home.classes} />
        {/* right of the list; stays in view while a long list scrolls. On a phone: below the list */}
        <div className="lg:sticky lg:top-4">
          <MiniCalendar classes={home.classes} />
        </div>
      </div>
      {home.share.length > 0 && <ShareCourses items={home.share} />}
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
} as const;

/** Instead of the dashboard until an admin has approved the account. */
function StatusCard({ approval }: { approval: keyof typeof STATUS }) {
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

/** Until the profile page is filled in: payouts need it. */
function ProfileNotice() {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:p-6">
      <div className="flex flex-1 gap-4 sm:items-center">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-amber-700">
          <UserIcon className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 className="font-semibold text-ink">Complete your profile</h3>
          <p className="mt-1 text-sm text-muted">Add your address, your work, your ID and where we should send your money. You need it to get paid.</p>
        </div>
      </div>
      {/* under the text on a phone, the full width */}
      <LinkButton href={routes.profile} size="sm" className="w-full shrink-0 sm:w-auto">
        Complete profile
      </LinkButton>
    </section>
  );
}
