import Link from "next/link";

import { Logo } from "@/components/logo";

const groups = [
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
    title: "Help",
    links: [
      { label: "FAQ", href: "/#faq" },
      { label: "Resources", href: "/resources" },
      { label: "Status", href: "/status" },
      { label: "Contact sales", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-background text-primary-text">
      <div className="page-container grid gap-12 pt-14 pb-10 md:grid-cols-[2fr_1fr_1fr_1fr] lg:pt-20">
        <div className="flex flex-col justify-between gap-10">
          <Logo />
          <p className="hidden text-sm text-muted-text md:block">© 2026 AdNet</p>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-sm font-medium text-muted-text">{group.title}</h2>
            <ul className="mt-3">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-9 items-center text-base font-medium underline-offset-4 hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <p className="text-sm text-muted-text md:hidden">© 2026 AdNet</p>
      </div>
    </footer>
  );
}
