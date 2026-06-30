import Link from "next/link";
import {
  IconArrowUpRight,
  IconBrandGithub,
  IconBrandLinkedin,
  IconBrandX,
} from "@tabler/icons-react";

const footerGroups = [
  {
    title: "Exchange",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Publishers", href: "/#publishers" },
      { label: "Advertisers", href: "/#advertisers" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Revenue", href: "/#revenue" },
      { label: "Platform preview", href: "/#platform" },
      { label: "FAQ", href: "/#faq" },
      { label: "Resources", href: "/resources" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Contact sales", href: "/contact" },
      { label: "Status", href: "/status" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

const socials = [
  { label: "X", href: "https://x.com", icon: IconBrandX },
  { label: "LinkedIn", href: "https://linkedin.com", icon: IconBrandLinkedin },
  { label: "GitHub", href: "https://github.com", icon: IconBrandGithub },
];

function BrandMark() {
  return (
    <span className="flex size-9 items-center justify-center rounded-[11px] bg-brand text-[#08140C]">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
        <circle cx="5" cy="6" r="2" fill="currentColor" />
        <circle cx="5" cy="18" r="2" fill="currentColor" />
        <circle cx="19" cy="12" r="2.4" fill="currentColor" />
        <path
          d="M7 6.6c5 1.2 5 4.2 9.4 5.1M7 17.4c5-1.2 5-4.2 9.4-5.1"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border bg-surface">
      {/* CTA band */}
      <div className="page-container relative">
        <div className="grid gap-8 border-b border-border py-14 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:py-20">
          <div>
            <span className="eyebrow">Ready when you are</span>
            <h2 className="mt-5 max-w-2xl font-display text-4xl font-medium leading-[1.02] tracking-tight text-balance text-primary-text sm:text-5xl lg:text-6xl">
              Route real revenue with{" "}
              <span className="italic font-light text-brand">clarity</span>.
            </h2>
          </div>
          <div className="lg:justify-self-end">
            <p className="max-w-sm text-sm leading-7 text-secondary-text">
              Connect supply, demand, and revenue inside one transparent
              exchange — and watch every signal stay in plain sight.
            </p>
            <Link
              href="/auth/signup"
              className="group mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-[#08140C] transition-transform duration-200 hover:-translate-y-0.5 hover:no-underline"
            >
              Start routing
              <IconArrowUpRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                stroke={2}
              />
            </Link>
          </div>
        </div>
      </div>

      {/* Link grid */}
      <div className="page-container relative py-14 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2.5 hover:no-underline"
              aria-label="AdNet home"
            >
              <BrandMark />
              <span className="font-display text-xl font-semibold tracking-tight text-primary-text">
                AdNet
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-secondary-text">
              A transparent advertising exchange that routes publisher supply to
              advertiser demand — with revenue, performance, and control kept in
              plain sight.
            </p>
            <div className="mt-7 flex items-center gap-2">
              {socials.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="flex size-10 items-center justify-center rounded-full border border-border text-secondary-text transition-colors duration-200 hover:border-brand/50 hover:text-brand hover:no-underline"
                  >
                    <Icon className="size-[18px]" stroke={1.75} />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <h3 className="eyebrow">{group.title}</h3>
                <ul className="mt-5 grid gap-3.5">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1.5 text-sm text-secondary-text transition-colors duration-200 hover:text-primary-text hover:no-underline"
                      >
                        {link.label}
                        <IconArrowUpRight
                          className="size-3.5 -translate-y-px text-muted-text opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100 group-hover:text-brand"
                          stroke={1.75}
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-border pt-7 text-sm text-muted-text sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AdNet. All rights reserved.</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em]">
            Transparent advertising, end to end
          </p>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 left-1/2 w-full -translate-x-1/2 select-none text-center font-display text-[23vw] font-semibold leading-none tracking-tighter text-foreground/[0.03]"
      >
        AdNet
      </div>
    </footer>
  );
}
