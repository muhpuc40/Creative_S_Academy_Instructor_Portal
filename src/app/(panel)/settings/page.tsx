import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadError, PageTitle } from "@/components/panel/PageTitle";
import { DevicesCard, type DeviceItem } from "@/components/settings/DevicesCard";
import { PasswordCard } from "@/components/settings/PasswordCard";
import { ProfileCard } from "@/components/settings/ProfileCard";
import { getDevices } from "@/lib/instructor";
import { getMe } from "@/lib/auth/session";
import { timeAgo } from "@/lib/format";
import type { Device } from "@/types/instructor";

export const metadata: Metadata = { title: "Settings" };

/** Profile (name, photo), password and signed-in devices. */
export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageTitle title="Account Overview" subtitle="Your profile, password and devices." />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" aria-hidden />}>
        <Settings />
      </Suspense>
    </div>
  );
}

async function Settings() {
  const [me, devices] = await Promise.all([getMe(), getDevices()]);
  if (!me) return <LoadError />;
  const { instructor, profile } = me;

  return (
    <div className="space-y-6">
      {/* Profile, Password, Devices: each full width, one under the other */}
      <ProfileCard
        name={instructor.name}
        email={instructor.email}
        phone={instructor.phone}
        avatar={instructor.avatar}
        designation={profile.designation}
        bio={profile.bio}
      />
      <PasswordCard />
      {devices ? <DevicesCard devices={devices.map(toItem)} /> : <LoadError />}
    </div>
  );
}

/** "Chrome · Windows", "Dhaka, Bangladesh", "2 hours ago" (worked out here, so the browser shows the same text). The IP isn't shown. */
function toItem(device: Device): DeviceItem {
  const label = [device.browser, device.platform].filter(Boolean).join(" · ") || device.device_name || "Unknown device";
  return {
    id: device.id,
    label,
    location: device.location,
    lastActive: device.last_used_at ? timeAgo(device.last_used_at) : "unknown",
    current: device.is_current,
  };
}
