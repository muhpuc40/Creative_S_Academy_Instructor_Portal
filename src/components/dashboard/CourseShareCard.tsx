import { ShareButton } from "@/components/dashboard/ShareButton";
import { ImageIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";
import { shortDate, taka } from "@/lib/format";
import type { ShareItem } from "@/types/dashboard";

/** One course or combo: picture, title, price and Share (its page on the main website). */
export function CourseShareCard({ item }: { item: ShareItem }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white">
      <div className="relative aspect-video bg-soft">
        {item.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element -- course pictures come from the main website's storage
          <img src={item.thumbnail} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center text-brand/50">
            <ImageIcon className="size-8" />
          </span>
        )}
        {item.type === "combo" && (
          <span className="absolute top-2 left-2 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-brand shadow-sm">
            Combo · {item.course_count === 1 ? "1 course" : `${item.course_count} courses`}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h4 className="line-clamp-2 font-semibold text-ink" title={item.title}>
          {item.title}
        </h4>
        <p className="mt-1 text-sm">
          <span className="font-semibold text-ink">{taka(item.price)}</span>
          {item.old_price && <span className="ml-2 text-muted line-through">{taka(item.old_price)}</span>}
        </p>
        {item.ends_at && <p className="mt-0.5 text-xs text-amber-700">Offer ends {shortDate(item.ends_at)}</p>}
        <div className="mt-auto pt-4">
          <ShareButton title={item.title} url={`${siteConfig.mainSite}${item.path}`} />
        </div>
      </div>
    </article>
  );
}
