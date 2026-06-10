import Link from "next/link";
import type { ReactNode } from "react";
import {
  IconArrowRight,
  IconChartBar,
  IconCircleCheck,
  IconClock,
  IconCreditCard,
  IconDatabase,
  IconFilter,
  IconNetwork,
  IconReportAnalytics,
  IconRoute,
  IconTrendingUp,
} from "@tabler/icons-react";

import { Footer } from "@/components/footer";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

const trustMetrics = [
  { value: "99.9%", label: "Exchange uptime" },
  { value: "<120ms", label: "Median route decision" },
  { value: "24/7", label: "Traffic monitoring" },
  { value: "$42.6k", label: "Revenue routed preview" },
];

const exchangeSteps = [
  {
    title: "Supply enters",
    description: "Publisher sites and ad units send verified requests into the exchange.",
    icon: IconDatabase,
  },
  {
    title: "Demand responds",
    description: "Campaigns compete through quality, budget, audience, and performance signals.",
    icon: IconRoute,
  },
  {
    title: "Value is routed",
    description: "Revenue, spend, fill rate, and conversion outcomes return to the right operators.",
    icon: IconTrendingUp,
  },
];

const publisherBenefits = [
  "Site and ad unit health in one operational view",
  "Revenue routed by property, placement, day, and demand source",
  "Payments, reports, and support connected to the same traffic flow",
];

const advertiserBenefits = [
  "Campaign spend, CTR, conversions, and reach in one view",
  "Creative, audience, and billing state tied to campaign health",
  "Consistent filters and exports across performance workflows",
];

const previewRows = [
  { source: "News site", destination: "Retail campaign", status: "Flowing", value: "$12,840" },
  { source: "Finance blog", destination: "SaaS demand", status: "Delayed", value: "$8,410" },
  { source: "Sports app", destination: "Travel campaign", status: "Flowing", value: "$6,970" },
];

const faqs = [
  {
    question: "Is this an ad network?",
    answer:
      "No. The interface is designed around an exchange model: publisher supply, marketplace routing, advertiser demand, and transparent outcomes.",
  },
  {
    question: "Why does the product use Flow Grid visuals?",
    answer:
      "Flow Grid makes the core product legible. Traffic enters, demand responds, value routes back, and operators can see where attention is needed.",
  },
  {
    question: "Will previews use fake analytics?",
    answer:
      "No. Production product pages must show real data, loading states, empty states, or errors. The landing page uses structural preview data only.",
  },
  {
    question: "Is the dashboard dark-first?",
    answer:
      "Yes. Dashboard surfaces are designed dark-first for long operational sessions, then adapted carefully for light mode.",
  },
];

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-md border border-border bg-surface-secondary px-3 py-1 text-xs font-medium text-secondary-text">
      {children}
    </span>
  );
}

function SectionHeading({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <Reveal className="mx-auto max-w-3xl text-center">
      <SectionLabel>{label}</SectionLabel>
      <h2 className="mt-4 text-3xl font-bold leading-tight text-primary-text sm:text-4xl lg:text-5xl">{title}</h2>
      <p className="mt-4 text-base leading-7 text-secondary-text sm:text-lg">{description}</p>
    </Reveal>
  );
}

function LiveExchangeView() {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-primary-text p-2 text-background shadow-md dark:bg-surface dark:text-primary-text dark:shadow-none sm:p-3">
      <div className="rounded-lg border border-background/15 bg-primary-text p-3 dark:border-border dark:bg-surface sm:p-4">
        <div className="flex flex-col gap-4 border-b border-background/15 pb-4 dark:border-border sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase text-background/60 dark:text-muted-text">Live Exchange View</p>
            <h2 className="mt-1 text-lg font-semibold text-background dark:text-primary-text">Traffic Routing</h2>
          </div>
          <div className="flex w-fit items-center gap-2 rounded-md border border-background/15 px-3 py-2 text-xs text-background/70 dark:border-border dark:text-secondary-text">
            <span className="size-2 rounded-sm bg-success" />
            Flowing
          </div>
        </div>

        <div className="grid gap-3 py-3 sm:gap-4 sm:py-4 lg:grid-cols-[0.7fr_1.6fr_0.7fr]">
          <div className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-3">
            {["Publisher A", "Publisher B", "Publisher C"].map((label, index) => (
              <div key={label} className="min-w-0 rounded-lg border border-background/15 bg-background/5 p-3 dark:border-border dark:bg-surface-secondary">
                <p className="text-xs text-background/55 dark:text-muted-text">Supply node</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-medium text-background dark:text-primary-text">{label.replace("Publisher ", "P")}</span>
                  <span className="hidden text-xs text-background/55 dark:text-muted-text sm:inline">{index + 2}.4M</span>
                </div>
              </div>
            ))}
          </div>

          <div className="relative min-h-72 overflow-hidden rounded-lg border border-background/15 bg-background/5 dark:border-border dark:bg-surface-secondary sm:min-h-80">
            <div className="absolute inset-0 flow-grid opacity-35" aria-hidden="true" />
            <div className="absolute left-1/2 top-0 h-full w-px exchange-rail" aria-hidden="true" />
            <svg
              className="absolute inset-0 size-full"
              viewBox="0 0 520 360"
              role="img"
              aria-labelledby="live-exchange-title live-exchange-description"
            >
              <title id="live-exchange-title">Animated exchange routing visualization</title>
              <desc id="live-exchange-description">
                Publisher traffic moves through an exchange node and routes to advertiser demand while counters update.
              </desc>
              <g fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5">
                <path id="route-one" className="flow-path" d="M40 80 C160 80 160 180 260 180 C365 180 370 70 480 70" />
                <path id="route-two" className="flow-path" d="M40 180 C150 180 170 132 260 132 C350 132 365 180 480 180" />
                <path id="route-three" className="flow-path" d="M40 280 C160 280 172 230 260 230 C358 230 374 292 480 292" />
              </g>
              <g>
                {[
                  [40, 80],
                  [40, 180],
                  [40, 280],
                  [260, 180],
                  [480, 70],
                  [480, 180],
                  [480, 292],
                ].map(([x, y]) => (
                  <g key={`${x}-${y}`}>
                    <rect x={x - 15} y={y - 15} width="30" height="30" rx="8" fill="var(--surface)" stroke="var(--border)" />
                    <circle cx={x} cy={y} r="5" fill="var(--brand)" />
                  </g>
                ))}
              </g>
            </svg>

            <span className="packet-route-one absolute left-0 top-0 size-2.5 rounded-sm bg-success" aria-hidden="true" />
            <span className="packet-route-two absolute left-0 top-0 size-2.5 rounded-sm bg-brand" aria-hidden="true" />
            <span className="packet-route-three absolute left-0 top-0 size-2.5 rounded-sm bg-warning" aria-hidden="true" />

            <div className="absolute left-1/2 top-1/2 w-40 -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-surface p-4 text-primary-text shadow-sm dark:shadow-none sm:w-44">
              <p className="text-xs font-medium text-secondary-text">Exchange Core</p>
              <p className="mt-1 text-2xl font-semibold">$42,680</p>
              <p className="mt-1 text-xs text-muted-text">Revenue routed today</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-3">
            {["Retail", "SaaS", "Travel"].map((label, index) => (
              <div key={label} className="min-w-0 rounded-lg border border-background/15 bg-background/5 p-3 dark:border-border dark:bg-surface-secondary">
                <p className="text-xs text-background/55 dark:text-muted-text">Demand node</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-medium text-background dark:text-primary-text">{label}</span>
                  <span className="hidden text-xs text-background/55 dark:text-muted-text sm:inline">{94 - index * 3}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-3 border-t border-background/15 pt-4 dark:border-border sm:grid-cols-3">
          {[
            ["Fill rate", "94.2%"],
            ["Requests", "8.4M"],
            ["eCPM", "$4.84"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-background/15 bg-background/5 p-4 dark:border-border dark:bg-surface-secondary">
              <p className="text-xs text-background/55 dark:text-muted-text">{label}</p>
              <p className="mt-2 text-xl font-semibold text-background dark:text-primary-text">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SparklinePanel() {
  return (
    <div className="rounded-xl border border-border bg-surface p-6 shadow-sm dark:shadow-none">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-secondary-text">Revenue Routed</p>
          <p className="mt-2 text-4xl font-semibold text-primary-text">$18,420</p>
        </div>
        <IconReportAnalytics className="size-7 text-brand" stroke={1.75} />
      </div>
      <svg className="mt-8 h-32 w-full text-brand" viewBox="0 0 520 140" role="img" aria-label="Revenue routed trending upward">
        <path
          className="metric-sparkline"
          d="M8 112 C70 106 82 72 138 78 C198 85 196 44 258 54 C315 63 330 22 386 32 C438 41 452 18 512 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {[
          ["Requests", "3.8M"],
          ["Fill", "94.2%"],
          ["eCPM", "$4.84"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-border bg-surface-secondary p-4">
            <p className="text-xs text-muted-text">{label}</p>
            <p className="mt-2 text-lg font-semibold text-primary-text">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="bg-background text-primary-text">
      <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:min-h-[90vh] lg:pb-24">
        <div className="absolute inset-0 flow-grid-soft opacity-70" aria-hidden="true" />
        <div className="page-container relative grid items-center gap-8 sm:gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <SectionLabel>Advertising Exchange Platform</SectionLabel>
            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-none text-primary-text sm:text-6xl lg:text-7xl">
              Monetize Every Impression. Reach Every Audience.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-secondary-text sm:mt-6 sm:text-lg sm:leading-8">
              AdNet connects publisher traffic with advertiser demand through a transparent exchange built around revenue, performance, and operational control.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="h-12 rounded-md px-6 text-base font-semibold">
                <Link href="/auth/signup">
                  Get Started
                  <IconArrowRight className="size-5" stroke={1.75} />
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-md px-6 text-base font-semibold">
                <Link href="/contact">Contact Sales</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-7">
            <LiveExchangeView />
          </Reveal>
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <Reveal className="page-container grid grid-cols-2 gap-3 py-6 sm:gap-4 sm:py-8 lg:grid-cols-4">
          {trustMetrics.map((metric) => (
            <div key={metric.label} className="rounded-lg border border-border bg-surface-secondary p-4 sm:p-6">
              <p className="text-2xl font-semibold text-primary-text sm:text-3xl">{metric.value}</p>
              <p className="mt-2 text-sm text-secondary-text">{metric.label}</p>
            </div>
          ))}
        </Reveal>
      </section>

      <section id="how-it-works" className="py-20 lg:py-24">
        <div className="page-container">
          <SectionHeading
            label="How Exchange Works"
            title="Traffic moves through a controlled marketplace."
            description="The interface makes the exchange visible from source to destination, so teams can see what moved, what earned, and what needs attention."
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {exchangeSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <Reveal key={step.title}>
                  <article className="h-full rounded-lg border border-border bg-surface p-6 shadow-sm transition-colors duration-150 hover:bg-surface-secondary dark:shadow-none">
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex size-11 items-center justify-center rounded-md border border-border bg-surface-secondary text-brand">
                        <Icon className="size-5" stroke={1.75} />
                      </span>
                      <span className="text-sm font-medium text-muted-text">0{index + 1}</span>
                    </div>
                    <h3 className="mt-6 text-xl font-semibold text-primary-text">{step.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-secondary-text">{step.description}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section id="publishers" className="border-y border-border bg-surface-secondary py-20 lg:py-24">
        <div className="page-container grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionLabel>Publisher Journey</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold leading-tight text-primary-text sm:text-4xl lg:text-5xl">
              See where supply flows and how revenue is routed.
            </h2>
            <p className="mt-5 text-base leading-7 text-secondary-text">
              Publisher teams get a focused operational surface for sites, ad units, revenue, payments, reports, and support.
            </p>
            <ul className="mt-8 grid gap-4">
              {publisherBenefits.map((benefit) => (
                <li key={benefit} className="flex gap-3 text-sm leading-6 text-secondary-text">
                  <IconCircleCheck className="mt-0.5 size-5 shrink-0 text-success" stroke={1.75} />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal>
            <SparklinePanel />
          </Reveal>
        </div>
      </section>

      <section id="advertisers" className="py-20 lg:py-24">
        <div className="page-container grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="order-2 lg:order-1">
            <div className="rounded-xl border border-border bg-surface p-6 shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
                <div>
                  <p className="text-sm font-medium text-secondary-text">Advertiser Overview</p>
                  <h3 className="mt-1 text-2xl font-semibold text-primary-text">Active Demand</h3>
                </div>
                <IconChartBar className="size-7 text-brand" stroke={1.75} />
              </div>
              <div className="mt-6 space-y-4">
                {[
                  ["Campaign Health", "Flowing"],
                  ["Spend Today", "$9,840"],
                  ["Conversions", "1,284"],
                  ["Audience Reach", "2.6M"],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface-secondary p-4">
                    <span className="text-sm text-secondary-text">{label}</span>
                    <span className="text-base font-semibold text-primary-text">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal className="order-1 lg:order-2">
            <SectionLabel>Advertiser Journey</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold leading-tight text-primary-text sm:text-4xl lg:text-5xl">
              Reach audiences without losing sight of performance.
            </h2>
            <p className="mt-5 text-base leading-7 text-secondary-text">
              Advertisers see campaign health, creative status, audience reach, analytics, billing, and support through the same operating model.
            </p>
            <ul className="mt-8 grid gap-4">
              {advertiserBenefits.map((benefit) => (
                <li key={benefit} className="flex gap-3 text-sm leading-6 text-secondary-text">
                  <IconCircleCheck className="mt-0.5 size-5 shrink-0 text-success" stroke={1.75} />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section id="revenue" className="border-y border-border bg-surface py-20 lg:py-24">
        <div className="page-container">
          <SectionHeading
            label="Revenue Transparency"
            title="Financial signals stay close to traffic signals."
            description="Revenue, spend, fill rate, CTR, conversions, and payment state are designed as operational facts, not decorative analytics."
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {[
              { title: "Revenue", value: "$42,680", icon: IconCreditCard, detail: "Routed across verified publisher supply." },
              { title: "Traffic", value: "8.4M", icon: IconNetwork, detail: "Requests processed through exchange paths." },
              { title: "Optimization", value: "17%", icon: IconFilter, detail: "Lift from healthier demand matching." },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <Reveal key={item.title}>
                  <article className="h-full rounded-lg border border-border bg-surface-secondary p-6 transition-colors duration-150 hover:bg-surface">
                    <Icon className="size-6 text-brand" stroke={1.75} />
                    <p className="mt-6 text-sm font-medium text-secondary-text">{item.title}</p>
                    <p className="mt-2 text-4xl font-semibold text-primary-text">{item.value}</p>
                    <p className="mt-4 text-sm leading-6 text-secondary-text">{item.detail}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section id="platform" className="py-20 lg:py-24">
        <div className="page-container grid gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionLabel>Platform Preview</SectionLabel>
            <h2 className="mt-4 text-3xl font-bold leading-tight text-primary-text sm:text-4xl lg:text-5xl">
              Built like mission control for the exchange.
            </h2>
            <p className="mt-5 text-base leading-7 text-secondary-text">
              The dashboard favors dense but readable operational surfaces: consistent filters, stable tables, clear metrics, and no ornamental panels.
            </p>
          </Reveal>

          <Reveal>
            <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm dark:shadow-none">
              <div className="flex h-[72px] items-center justify-between border-b border-border px-6">
                <div>
                  <p className="text-sm text-secondary-text">Exchange Activity</p>
                  <h3 className="text-lg font-semibold text-primary-text">Traffic Routing</h3>
                </div>
                <IconClock className="size-6 text-brand" stroke={1.75} />
              </div>
              <div className="grid gap-3 p-4 sm:hidden">
                {previewRows.map((row) => (
                  <article key={row.source} className="rounded-lg border border-border bg-surface-secondary p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-primary-text">{row.source}</p>
                        <p className="mt-1 text-xs text-secondary-text">{row.destination}</p>
                      </div>
                      <span className="rounded-md border border-border bg-surface px-2 py-1 text-xs font-medium text-secondary-text">
                        {row.status}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                      <span className="text-xs text-muted-text">Routed value</span>
                      <span className="text-sm font-semibold text-primary-text">{row.value}</span>
                    </div>
                  </article>
                ))}
              </div>
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full min-w-[560px] text-left">
                  <thead className="h-12 border-b border-border bg-surface-secondary text-sm text-secondary-text">
                    <tr>
                      <th className="px-6 font-medium">Source</th>
                      <th className="px-6 font-medium">Destination</th>
                      <th className="px-6 font-medium">Status</th>
                      <th className="px-6 text-right font-medium">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.map((row) => (
                      <tr key={row.source} className="h-[52px] border-b border-border last:border-0 hover:bg-surface-secondary">
                        <td className="px-6 text-sm text-primary-text">{row.source}</td>
                        <td className="px-6 text-sm text-secondary-text">{row.destination}</td>
                        <td className="px-6">
                          <span className="rounded-md border border-border bg-surface-secondary px-2 py-1 text-xs font-medium text-secondary-text">
                            {row.status}
                          </span>
                        </td>
                        <td className="px-6 text-right text-sm font-semibold text-primary-text">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="faq" className="border-y border-border bg-surface-secondary py-20 lg:py-24">
        <div className="page-container">
          <SectionHeading
            label="FAQ"
            title="Practical answers for a serious exchange."
            description="The redesign keeps the product focused on trust, transparent operations, and repeatable workflows."
          />
          <div className="mx-auto mt-12 grid max-w-4xl gap-4">
            {faqs.map((faq) => (
              <Reveal key={faq.question}>
                <article className="rounded-lg border border-border bg-surface p-6">
                  <h3 className="text-lg font-semibold text-primary-text">{faq.question}</h3>
                  <p className="mt-3 text-sm leading-6 text-secondary-text">{faq.answer}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-background py-20 lg:py-24">
        <Reveal className="page-container rounded-xl border border-border bg-surface p-8 shadow-sm dark:shadow-none lg:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_0.6fr]">
            <div>
              <SectionLabel>Get Started</SectionLabel>
              <h2 className="mt-4 text-3xl font-bold leading-tight text-primary-text sm:text-4xl">
                Connect supply, demand, and revenue in one exchange.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-secondary-text">
                Start with a focused marketplace surface built for publishers, advertisers, and operators who need clarity over spectacle.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Button asChild className="h-12 rounded-md px-6 text-base font-semibold">
                <Link href="/auth/signup">Get Started</Link>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-md px-6 text-base font-semibold">
                <Link href="/contact">Contact Sales</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>

      <Footer />
    </main>
  );
}
