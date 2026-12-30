import type { Metadata } from "next";
import { Suspense } from "react";
import { NotificationsFeed } from "@/components/notifications/NotificationsFeed";
import { PushSettingsCard } from "@/components/notifications/PushSettings";
import { LoadError, PageTitle } from "@/components/panel/PageTitle";
import { getNotifications } from "@/lib/instructor";

export const metadata: Metadata = { title: "Notifications" };

/** /notifications: everything the bell has shown. */
export default function NotificationsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageTitle title="Notifications" subtitle="News about your account." />
      <PushSettingsCard />
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-white" aria-hidden />}>
        <FirstPage />
      </Suspense>
    </div>
  );
}

async function FirstPage() {
  const page = await getNotifications();
  return page ? <NotificationsFeed initial={page} /> : <LoadError />;
}
