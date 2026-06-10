import Link from "next/link";
import { IconNetwork } from "@tabler/icons-react";

const footerGroups = [
  {
    title: "Exchange",
    links: [
      { label: "Publishers", href: "/#publishers" },
      { label: "Advertisers", href: "/#advertisers" },
      { label: "Pricing", href: "/pricing" },
      { label: "Resources", href: "/resources" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Revenue Transparency", href: "/#revenue" },
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Platform Preview", href: "/#platform" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Contact Sales", href: "/contact" },
      { label: "Status", href: "/status" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="page-container py-16">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1.9fr]">
          <div>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-3 text-primary-text hover:no-underline"
              aria-label="AdNet home"
            >
              <span className="flex size-10 items-center justify-center rounded-md border border-border bg-surface-secondary text-brand">
                <IconNetwork className="size-5" stroke={1.75} />
              </span>
              <span className="text-base font-semibold">AdNet</span>
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-6 text-secondary-text">
              A connected advertising exchange for routing publisher traffic to advertiser demand with clear revenue and performance signals.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <h2 className="text-sm font-semibold text-primary-text">{group.title}</h2>
                <ul className="mt-4 grid gap-3">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-secondary-text transition-colors duration-150 hover:text-primary-text"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-border pt-8 text-sm text-muted-text sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AdNet. All rights reserved.</p>
          <p>Traffic routed. Revenue visible. Demand connected.</p>
        </div>
      </div>
    </footer>
  );
}
