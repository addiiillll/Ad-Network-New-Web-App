import { BuyLink, SellLink } from "@/components/home/cta-links";
import { HeroWall } from "@/components/home/hero-wall";

export function Hero() {
  return (
    <section className="bg-background pt-[72px] text-primary-text">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-4 pt-8 pb-20 sm:px-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10 lg:px-10 lg:pt-4 lg:pb-6">
        {/* The headline is sized to this column, so it always sets in two lines. */}
        <div className="@container flex flex-col justify-between gap-7 lg:pb-1">
          <h1 className="text-[clamp(2.25rem,13cqw,6.5rem)] font-semibold leading-[1] tracking-[-0.035em] [font-stretch:108%]">
            <span className="block">Ad space,</span>
            <span className="block whitespace-nowrap">sold in the open.</span>
          </h1>

          <div>
            <p className="max-w-[27rem] text-lg leading-[1.55] text-secondary-text lg:text-xl lg:leading-[1.5]">
              Publishers list their space, advertisers bid for it, and both
              sides see the numbers.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <SellLink />
              <BuyLink />
            </div>
          </div>
        </div>

        <HeroWall />
      </div>
    </section>
  );
}
