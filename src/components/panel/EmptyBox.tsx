/** A dashed box for an empty list. */
export function EmptyBox({ title, text }: { title: string; text?: string }) {
  return (
    <section className="rounded-2xl border border-dashed border-line bg-white p-8 text-center">
      <h3 className="font-semibold text-ink">{title}</h3>
      {text && <p className="mt-1 text-sm text-muted">{text}</p>}
    </section>
  );
}
