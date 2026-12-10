import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <p className="text-sm font-semibold text-brand">404</p>
        <h1 className="mt-2 text-2xl font-bold text-ink">Page not found</h1>
        <p className="mt-2 text-sm text-muted">This page doesn&apos;t exist.</p>
        <LinkButton href="/" className="mt-6">
          Go to dashboard
        </LinkButton>
      </div>
    </main>
  );
}
