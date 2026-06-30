import Link from "next/link";
import { IconArrowRight, IconArrowUpRight } from "@tabler/icons-react";

import { Footer } from "@/components/footer";
import { Reveal, Stagger, StaggerItem } from "@/components/reveal";
import { Marquee } from "@/components/magicui/marquee";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const IMG = {
  hero: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=2400&q=80",
  publishers: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1600&q=80",
  advertisers: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1600&q=80",
  cta: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2070&q=80",
};

const heroIndex = [
  { num: "01", label: "Publishers", note: "Monetize every placement", href: "#publishers" },
  { num: "02", label: "Advertisers", note: "Reach verified audiences", href: "#advertisers" },
  { num: "03", label: "How it works", note: "Traffic to settled revenue", href: "#how-it-works" },
];

const marqueeWords = [
  "Transparent routing",
  "Verified supply",
  "Brand-safe demand",
  "Real-time revenue",
  "Global reach",
  "Honest pricing",
];

const statsBand = [
  ["$42M+", "Revenue routed to date"],
  ["8.4B", "Monthly ad requests"],
  ["1,200+", "Active publishers"],
  ["<120ms", "Median route decision"],
];

const publisherFeatures = [
  "Monetize every placement with competing demand",
  "Track revenue by site, unit, day, and source",
  "Get paid on time, with fully itemized reporting",
];

const advertiserFeatures = [
  "Reach verified audiences across premium supply",
  "Control spend, pacing, and frequency with precision",
  "See conversions and ROAS beside every dollar",
];

const steps = [
  {
    index: "01",
    title: "Connect your supply",
    description:
      "Publishers add sites and ad units. We verify quality and open them to competing demand within minutes — no lengthy integration.",
  },
  {
    index: "02",
    title: "Let demand compete",
    description:
      "Advertisers bid on audiences using budget, targeting, and performance signals. Every auction is settled in real time.",
  },
  {
    index: "03",
    title: "Route the value back",
    description:
      "Revenue, spend, fill, and conversions return to the right operators — itemized down to the individual placement.",
  },
];

const principles = [
  {
    title: "Transparent by default",
    description:
      "Every fee, every route, every settlement is visible. No mystery margins and no hidden intermediaries between supply and demand.",
  },
  {
    title: "Fast where it counts",
    description:
      "Sub-120ms auctions keep pages quick and demand competitive, so attention is never left waiting on the table.",
  },
  {
    title: "Revenue you can act on",
    description:
      "Financial signals sit beside traffic signals — the same view that surfaces a dip is the one you use to correct it.",
  },
];

const faqs = [
  {
    question: "How is AdNet different from an ad network?",
    answer:
      "A network resells inventory behind a curtain. AdNet is an exchange: publisher supply and advertiser demand meet directly, and every route, fee, and settlement stays visible to both sides.",
  },
  {
    question: "How fast can I start earning?",
    answer:
      "Most publishers verify a property and go live the same day. Add your site, place an ad unit, and competing demand begins routing immediately.",
  },
  {
    question: "Is the supply brand-safe and verified?",
    answer:
      "Yes. Every property is reviewed and continuously monitored for quality and fraud, so advertisers bid with confidence and publishers keep premium demand.",
  },
  {
    question: "What does it cost?",
    answer:
      "A single, transparent revenue share — no setup fees and no hidden margins. You always see the gross, the share, and the net on the same line.",
  },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="eyebrow">{children}</span>;
}

function SectionHead({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-5">
      <span className="font-mono text-xs text-brand">{index}</span>
      <Eyebrow>{label}</Eyebrow>
      <span className="rule-flex flex-1" />
    </div>
  );
}

/* Forest-tinted, contained editorial image */
function PhotoPanel({ src, className }: { src: string; className?: string }) {
  return (
    <div className={className}>
      <img src={src} alt="" aria-hidden="true" className="img-rich absolute inset-0 size-full" />
      <div className="forest-tint absolute inset-0" aria-hidden="true" />
      <div className="forest-veil absolute inset-0" aria-hidden="true" />
      <div className="grain pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-soft-light" aria-hidden="true" />
    </div>
  );
}

export default function Home() {
  return (
    <main className="overflow-x-clip bg-background text-primary-text">
      {/* ───────────────── HERO ───────────────── */}
      <section className="relative flex min-h-screen flex-col overflow-hidden">
        {/* Editorial photographic ground */}
        <img src={IMG.hero} alt="" aria-hidden="true" className="img-rich absolute inset-0 size-full" />
        <div className="forest-tint absolute inset-0" aria-hidden="true" />
        <div
          className="absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "linear-gradient(102deg, var(--background) 6%, color-mix(in srgb, var(--background) 74%, transparent) 44%, color-mix(in srgb, var(--background) 36%, transparent) 74%, transparent 100%)",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-background to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-background to-transparent" aria-hidden="true" />
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-soft-light" aria-hidden="true" />

        <div className="page-container relative flex flex-1 flex-col pt-28 sm:pt-32">
          {/* Masthead */}
          <Reveal>
            <div className="flex items-center justify-between gap-4 border-b border-border/45 pb-5">
              <Eyebrow>The transparent advertising exchange</Eyebrow>
              <Eyebrow>Edition 2026</Eyebrow>
            </div>
          </Reveal>

          {/* Statement */}
          <div className="flex flex-1 flex-col justify-center py-14 lg:py-20">
            <Reveal>
              <h1 className="max-w-5xl font-display text-[3.25rem] font-medium leading-[0.9] tracking-[-0.03em] text-balance sm:text-7xl lg:text-[7.25rem]">
                Every impression,
                <br />
                <span className="italic font-light text-brand">in plain sight.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-9 max-w-xl text-lg leading-8 text-secondary-text">
                AdNet routes publisher traffic to advertiser demand through one
                transparent exchange — revenue, performance, and control kept in
                full view.
              </p>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <Button asChild className="h-13 rounded-full px-7 text-base font-semibold transition-transform duration-200 hover:-translate-y-0.5">
                  <Link href="/auth/signup">
                    Start for free
                    <IconArrowRight className="size-5" stroke={2} />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-13 rounded-full border-border/70 bg-surface/20 px-7 text-base font-semibold backdrop-blur">
                  <Link href="/contact">Talk to sales</Link>
                </Button>
              </div>
            </Reveal>
          </div>

          {/* Editorial index */}
          <Reveal delay={0.26}>
            <div className="grid border-t border-border/45 sm:grid-cols-3">
              {heroIndex.map((item, i) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`group flex items-center justify-between gap-4 py-6 transition-colors duration-200 hover:no-underline sm:py-7 ${
                    i > 0 ? "border-t border-border/45 sm:border-l sm:border-t-0 sm:pl-8" : ""
                  } ${i < 2 ? "sm:pr-8" : ""}`}
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-brand">{item.num}</span>
                    <span>
                      <span className="block font-display text-xl font-medium text-primary-text">
                        {item.label}
                      </span>
                      <span className="mt-1 block text-sm text-muted-text">{item.note}</span>
                    </span>
                  </span>
                  <IconArrowUpRight
                    className="size-5 shrink-0 text-muted-text transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand"
                    stroke={1.5}
                  />
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────────────── MARQUEE ───────────────── */}
      <section className="border-y border-border bg-surface py-6">
        <Marquee pauseOnHover className="marquee-band [--duration:26s] [--gap:0rem]">
          {marqueeWords.map((word) => (
            <span key={word} className="flex items-center">
              <span className="px-9 font-display text-2xl font-light italic text-secondary-text sm:text-3xl">
                {word}
              </span>
              <span className="text-brand" aria-hidden="true">/</span>
            </span>
          ))}
        </Marquee>
      </section>

      {/* ───────────────── MANIFESTO ───────────────── */}
      <section className="py-24 lg:py-36">
        <div className="page-container">
          <SectionHead index="00" label="The premise" />
          <Reveal>
            <p className="mt-12 max-w-5xl font-display text-3xl font-light leading-[1.28] tracking-tight text-balance sm:text-4xl lg:text-[3.4rem] lg:leading-[1.16]">
              No black boxes. No mystery fees. A clean marketplace where traffic
              enters, demand answers, and{" "}
              <span className="italic text-brand">value routes back</span> —
              every signal visible from source to settlement.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ───────────────── STATS BAND ───────────────── */}
      <section className="border-y border-border bg-surface py-16 lg:py-20">
        <div className="page-container">
          <Stagger className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
            {statsBand.map(([value, label]) => (
              <StaggerItem key={label}>
                <p className="font-display text-5xl font-semibold tracking-tight text-primary-text sm:text-6xl lg:text-[4.5rem]">
                  {value}
                </p>
                <p className="mt-3 max-w-[12rem] text-sm leading-6 text-secondary-text">{label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ───────────────── PUBLISHERS ───────────────── */}
      <section id="publishers" className="py-24 lg:py-32">
        <div className="page-container">
          <SectionHead index="01" label="For Publishers" />
          <div className="mt-12 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <h2 className="font-display text-4xl font-medium leading-[1.0] tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Turn your audience into dependable revenue.
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-8 text-secondary-text">
                A focused surface for sites, ad units, revenue, payments, and
                support — so you always know what&apos;s earning, and why.
              </p>
              <ul className="mt-10 border-t border-border">
                {publisherFeatures.map((feature, i) => (
                  <li key={feature} className="flex items-baseline gap-5 border-b border-border py-5">
                    <span className="font-mono text-xs text-brand">0{i + 1}</span>
                    <span className="text-base leading-7 text-secondary-text">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/auth/signup"
                className="group mt-9 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary-text hover:no-underline"
              >
                Become a publisher
                <IconArrowRight className="size-4 text-brand transition-transform duration-200 group-hover:translate-x-1" stroke={2} />
              </Link>
            </Reveal>

            <Reveal delay={0.12}>
              <PhotoPanel
                src={IMG.publishers}
                className="relative aspect-[5/4] overflow-hidden rounded-[26px] border border-border"
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────────── ADVERTISERS ───────────────── */}
      <section id="advertisers" className="border-y border-border bg-surface py-24 lg:py-32">
        <div className="page-container">
          <SectionHead index="02" label="For Advertisers" />
          <div className="mt-12 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal className="order-2 lg:order-1" delay={0.12}>
              <PhotoPanel
                src={IMG.advertisers}
                className="relative aspect-[5/4] overflow-hidden rounded-[26px] border border-border"
              />
            </Reveal>

            <Reveal className="order-1 lg:order-2">
              <h2 className="font-display text-4xl font-medium leading-[1.0] tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Reach the right people, prove every dollar.
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-8 text-secondary-text">
                Campaign health, creative, audience, and billing in one model —
                performance attached to spend at every step.
              </p>
              <ul className="mt-10 border-t border-border">
                {advertiserFeatures.map((feature, i) => (
                  <li key={feature} className="flex items-baseline gap-5 border-b border-border py-5">
                    <span className="font-mono text-xs text-brand">0{i + 1}</span>
                    <span className="text-base leading-7 text-secondary-text">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/auth/signup"
                className="group mt-9 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary-text hover:no-underline"
              >
                Launch a campaign
                <IconArrowRight className="size-4 text-brand transition-transform duration-200 group-hover:translate-x-1" stroke={2} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────────── HOW IT WORKS ───────────────── */}
      <section id="how-it-works" className="py-24 lg:py-32">
        <div className="page-container">
          <SectionHead index="03" label="How it works" />
          <Reveal>
            <h2 className="mt-10 max-w-3xl font-display text-4xl font-medium leading-[1.0] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Three steps from traffic to settled revenue.
            </h2>
          </Reveal>

          <Stagger className="mt-16 border-t border-border">
            {steps.map((step) => (
              <StaggerItem key={step.index}>
                <article className="group grid grid-cols-[auto_1fr] items-baseline gap-6 border-b border-border py-9 transition-colors duration-300 sm:grid-cols-[11rem_1fr] sm:gap-12 sm:py-12">
                  <span className="font-display text-6xl font-light tabular-nums text-muted-text/30 transition-colors duration-300 group-hover:text-brand sm:text-8xl">
                    {step.index}
                  </span>
                  <div className="max-w-2xl">
                    <h3 className="font-display text-2xl font-medium text-primary-text sm:text-4xl">
                      {step.title}
                    </h3>
                    <p className="mt-4 text-base leading-7 text-secondary-text sm:text-lg sm:leading-8">
                      {step.description}
                    </p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ───────────────── PLATFORM PREVIEW ───────────────── */}
      <section id="platform" className="border-y border-border bg-surface py-24 lg:py-32">
        <div className="page-container">
          <SectionHead index="04" label="Platform preview" />
          <div className="mt-12 grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-16">
            <Reveal>
              <h2 className="font-display text-4xl font-medium leading-[1.0] tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Mission control for the exchange.
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-8 text-secondary-text">
                Dense but readable surfaces — consistent filters, stable tables,
                and clear metrics. The data stays calm so you can move quickly.
              </p>
            </Reveal>

            <Reveal delay={0.12}>
              <figure className="overflow-hidden rounded-[22px] border border-border bg-background">
                <div className="flex items-center justify-between border-b border-border px-6 py-4">
                  <Eyebrow>Revenue overview</Eyebrow>
                  <span className="font-mono text-[11px] text-muted-text">Last 30 days</span>
                </div>

                <div className="p-6">
                  <div className="flex items-end justify-between gap-4">
                    <p className="font-display text-[2.75rem] font-semibold leading-none tracking-tight text-primary-text">
                      $386,204
                    </p>
                    <span className="pb-1 font-mono text-xs text-brand">+17.4%</span>
                  </div>

                  <svg className="mt-7 h-40 w-full text-brand" viewBox="0 0 560 160" preserveAspectRatio="none" role="img" aria-label="Revenue trending upward over thirty days">
                    <defs>
                      <linearGradient id="prev-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path d="M0 132 C70 124 92 92 152 98 C216 104 214 60 284 66 C348 72 366 32 426 38 C482 44 506 24 560 20 L560 160 L0 160 Z" fill="url(#prev-fill)" />
                    <path d="M0 132 C70 124 92 92 152 98 C216 104 214 60 284 66 C348 72 366 32 426 38 C482 44 506 24 560 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>

                  <div className="mt-6 grid grid-cols-3 border-t border-border">
                    {[["Fill rate", "94.2%"], ["Requests", "8.4M"], ["eCPM", "$4.84"]].map(([label, value], i) => (
                      <div key={label} className={`py-5 ${i > 0 ? "border-l border-border pl-5" : ""}`}>
                        <Eyebrow>{label}</Eyebrow>
                        <p className="mt-2 font-display text-2xl font-semibold text-primary-text">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────────── PRINCIPLES ───────────────── */}
      <section className="py-24 lg:py-32">
        <div className="page-container">
          <SectionHead index="05" label="Why operators choose AdNet" />
          <Stagger className="mt-14 grid gap-x-12 gap-y-12 border-t border-border pt-12 sm:grid-cols-3">
            {principles.map((p, i) => (
              <StaggerItem key={p.title}>
                <span className="font-mono text-xs text-brand">0{i + 1}</span>
                <h3 className="mt-6 font-display text-2xl font-medium text-primary-text sm:text-[1.75rem]">
                  {p.title}
                </h3>
                <p className="mt-4 text-base leading-7 text-secondary-text">{p.description}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ───────────────── TESTIMONIAL ───────────────── */}
      <section className="border-y border-border bg-surface py-24 lg:py-32">
        <div className="page-container">
          <Reveal>
            <Eyebrow>From the field</Eyebrow>
            <blockquote className="mt-10 max-w-5xl font-display text-3xl font-light leading-[1.28] tracking-tight text-balance sm:text-4xl lg:text-[3rem] lg:leading-[1.2]">
              AdNet gave us a revenue picture we&apos;d never had before. We can
              finally see exactly where every dollar comes from —{" "}
              <span className="italic text-brand">and act on it the same day.</span>
            </blockquote>
            <figcaption className="mt-10 flex items-center gap-4 text-sm">
              <span className="h-px w-10 bg-brand" aria-hidden="true" />
              <span className="font-medium text-primary-text">Maya Okonkwo</span>
              <span className="text-muted-text">Head of Revenue, Meridian Media</span>
            </figcaption>
          </Reveal>
        </div>
      </section>

      {/* ───────────────── FAQ ───────────────── */}
      <section id="faq" className="py-24 lg:py-32">
        <div className="page-container">
          <SectionHead index="06" label="Questions" />
          <div className="mt-12 grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <h2 className="font-display text-4xl font-medium leading-[1.0] tracking-tight text-balance sm:text-5xl">
                Straight answers for a serious exchange.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <Accordion type="single" collapsible className="w-full border-t border-border">
                {faqs.map((faq, index) => (
                  <AccordionItem key={faq.question} value={faq.question} className="border-border">
                    <AccordionTrigger className="gap-6 py-6 text-left font-display text-lg font-medium text-primary-text hover:no-underline sm:text-xl">
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-xs text-brand">0{index + 1}</span>
                        {faq.question}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="pl-9 text-base leading-7 text-secondary-text">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────────── CTA ───────────────── */}
      <section className="relative overflow-hidden">
        <img src={IMG.cta} alt="" aria-hidden="true" className="img-rich absolute inset-0 size-full" />
        <div className="forest-tint absolute inset-0" aria-hidden="true" />
        <div className="absolute inset-0" aria-hidden="true" style={{ backgroundColor: "color-mix(in srgb, var(--background) 86%, transparent)" }} />
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-soft-light" aria-hidden="true" />

        <div className="page-container relative py-28 text-center lg:py-44">
          <Reveal>
            <Eyebrow>Start today</Eyebrow>
            <h2 className="mx-auto mt-8 max-w-4xl font-display text-5xl font-medium leading-[0.96] tracking-tight text-balance sm:text-7xl lg:text-[6.5rem]">
              Bring your traffic{" "}
              <span className="italic font-light text-brand">into the open</span>.
            </h2>
            <p className="mx-auto mt-7 max-w-xl text-lg leading-8 text-secondary-text">
              Connect supply, demand, and revenue in one exchange built for
              clarity over spectacle.
            </p>
            <div className="mt-11 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild className="h-14 rounded-full px-8 text-base font-semibold transition-transform duration-200 hover:-translate-y-0.5">
                <Link href="/auth/signup">
                  Start for free
                  <IconArrowRight className="size-5" stroke={2} />
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-14 rounded-full border-border/70 bg-surface/20 px-8 text-base font-semibold backdrop-blur">
                <Link href="/contact">Talk to sales</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </main>
  );
}
