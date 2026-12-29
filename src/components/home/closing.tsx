import { BuyLink, SellLink } from "@/components/home/cta-links";

/** The page ends on the largest format, still open. True 970x250 proportions on desktop. */
export function Closing() {
  return (
    <section className="page-container pb-6 lg:pb-10">
      <div className="@container flex flex-col justify-between gap-16 rounded-md bg-open p-6 text-on-open sm:p-10 lg:aspect-[970/250]">
        <div className="flex items-start justify-between gap-6">
          <h2 className="font-display text-[clamp(2.75rem,8cqw,7.5rem)] font-semibold leading-[0.96]">
            This space is open.
          </h2>
          <span className="hidden shrink-0 pt-2 text-sm font-medium sm:block">970 × 250</span>
        </div>
        {/* Fixed dark-on-yellow buttons: this block looks the same in light and dark mode. */}
        <div className="flex flex-wrap gap-3">
          <SellLink className="bg-on-open text-open hover:bg-on-open/85 focus-visible:outline-on-open" />
          <BuyLink className="border-on-open/50 hover:border-on-open focus-visible:outline-on-open" />
        </div>
      </div>
    </section>
  );
}
