import Image from "next/image";

import { Wipe } from "@/components/home/wipe";

const bidders = ["rectangle-a-2", "rectangle-a-1", "rectangle-b-2"];

/** One 300x250 slot, drawn three times and growing as it goes from empty to sold. */
export function HowASlotSells() {
  return (
    <section id="how-it-works" className="scroll-mt-[72px] pt-24 lg:pt-36">
      <div className="page-container">
        <h2 className="section-title max-w-[18ch]">What happens when a page loads</h2>

        <ol className="mt-12 grid gap-12 md:grid-cols-[3fr_4fr_6fr] md:items-end md:gap-6 lg:mt-16">
          <li>
            <Wipe className="@container aspect-[300/250]">
              <div className="flex size-full flex-col justify-between rounded-md bg-open p-[6cqw] text-on-open">
                <span className="text-sm font-medium">300 × 250</span>
                <span className="font-display text-[17cqw] font-semibold leading-[0.96]">Open</span>
              </div>
            </Wipe>
            <Step title="The slot opens">
              Someone visits a publisher&apos;s page, and the page asks AdNet for an ad that fits.
            </Step>
          </li>

          <li>
            <Wipe className="aspect-[300/250]" delay={0.15}>
              <div className="grid size-full grid-cols-3 gap-1.5 overflow-hidden rounded-md">
                {bidders.map((name) => (
                  <div key={name} className="relative">
                    <Image
                      src={`/images/hero/${name}.jpg`}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 420px, 100vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </Wipe>
            <Step title="Campaigns compete">
              Every campaign with an ad that size is scored on its bid, how well it suits the site, and
              where the visitor is.
            </Step>
          </li>

          <li>
            <Wipe className="aspect-[300/250]" delay={0.3}>
              <Image
                src="/images/hero/rectangle-a-1.jpg"
                alt="A diving mask at the edge of a pool, filling the ad slot"
                fill
                sizes="(min-width: 768px) 640px, 100vw"
                className="rounded-md object-cover"
              />
            </Wipe>
            <Step title="The winner runs">
              The ad appears. The advertiser pays what they bid, and the publisher&apos;s share lands in
              their balance.
            </Step>
          </li>
        </ol>
      </div>
    </section>
  );
}

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5 max-w-[26rem] md:min-h-[9.5rem]">
      <h3 className="text-xl font-semibold tracking-[-0.015em]">{title}</h3>
      <p className="mt-1.5 text-base leading-relaxed text-secondary-text">{children}</p>
    </div>
  );
}
