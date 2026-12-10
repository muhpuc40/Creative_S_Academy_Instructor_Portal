import Image from "next/image";
import { siteConfig } from "@/config/site";
import { AuthForm, type AuthMode } from "./AuthForm";

/** /login, /register and /forgot-password: logo, then the form in a card on a soft background. */
export function AuthPage({ mode }: { mode: AuthMode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-soft px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <Image src="/icon-192.png" alt="" width={44} height={44} className="rounded-xl" priority />
        <span className="font-heading text-lg font-semibold leading-tight text-ink">
          {siteConfig.name}
          <span className="block text-sm font-normal text-muted">{siteConfig.panel}</span>
        </span>
      </div>
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-xl shadow-brand/5 sm:p-8">
        <AuthForm initialMode={mode} />
      </div>
    </main>
  );
}
