import Image from "next/image";

const VIEWS = [
  { side: "What the publisher sees", file: "publisher", alt: "The publisher dashboard, showing earnings, views and clicks" },
  { side: "What the advertiser sees", file: "advertiser", alt: "The advertiser dashboard, showing spend, views and clicks" },
];

/** Real screens from the app, filled with sample data. */
export function BothSides() {
  return (
    <section id="platform" className="scroll-mt-[72px] pt-28 lg:pt-44">
      <div className="page-container">
        <h2 className="section-title max-w-[18ch]">The same auction, seen from both sides</h2>
        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-secondary-text">
          Every view and click is counted once. It shows up as spend for one side and earnings for the other.
        </p>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-2 lg:gap-6">
          {VIEWS.map((view) => (
            <figure key={view.file}>
              <figcaption className="mb-3 text-lg font-semibold">{view.side}</figcaption>
              <div className="overflow-hidden rounded-md border border-border">
                <Image
                  src={`/images/product/${view.file}-light.png`}
                  alt={view.alt}
                  width={1440}
                  height={1080}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="block w-full dark:hidden"
                />
                <Image
                  src={`/images/product/${view.file}-dark.png`}
                  alt={view.alt}
                  width={1440}
                  height={1080}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="hidden w-full dark:block"
                />
              </div>
            </figure>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted-text">Screens show sample data.</p>
      </div>
    </section>
  );
}
