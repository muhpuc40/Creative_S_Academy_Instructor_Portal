import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadError, PageTitle } from "@/components/panel/PageTitle";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { getProfileDetails } from "@/lib/instructor";

export const metadata: Metadata = { title: "Profile" };

/** Complete profile: address, professional details, ID and payment details. Payouts need it filled in. */
export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <PageTitle
        title="Profile Overview"
        subtitle="Your professional details, your ID and where we send your money."
      />
      <Suspense
        fallback={
          <div
            className="h-96 animate-pulse rounded-2xl bg-white"
            aria-hidden
          />
        }>
        <Profile />
      </Suspense>
    </div>
  );
}

async function Profile() {
  const data = await getProfileDetails();
  return data ? <ProfileForm data={data} /> : <LoadError />;
}
