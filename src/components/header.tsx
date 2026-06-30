"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconLogin2,
  IconMenu2,
  IconX,
} from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

const navigationItems = [
  { title: "How it works", href: "/#how-it-works" },
  { title: "Publishers", href: "/#publishers" },
  { title: "Advertisers", href: "/#advertisers" },
  { title: "Pricing", href: "/pricing" },
  { title: "Resources", href: "/resources" },
];

function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex size-9 items-center justify-center rounded-[11px] bg-brand text-[#08140C] shadow-[0_8px_24px_-10px_var(--brand-glow)]",
        className
      )}
    >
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

function Wordmark() {
  return (
    <span className="flex items-baseline gap-2">
      <span className="font-display text-[1.35rem] font-semibold leading-none tracking-[-0.01em] text-primary-text">
        AdNet
      </span>
      <span className="hidden text-[9.5px] uppercase tracking-[0.28em] text-muted-text sm:inline">
        Exchange
      </span>
    </span>
  );
}

export function Header() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 16);

    handler();
    window.addEventListener("scroll", handler, { passive: true });

    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 z-50 w-full transition-all duration-500",
        scrolled
          ? "border-b border-border/80 bg-background/72 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="page-container">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2.5 hover:no-underline"
            aria-label="AdNet home"
          >
            <BrandMark />
            <Wordmark />
          </Link>

          <nav
            className={cn(
              "hidden items-center gap-0.5 rounded-full px-1.5 py-1.5 transition-all duration-500 lg:flex",
              scrolled
                ? "border border-border/70 bg-surface/40 backdrop-blur"
                : "border border-transparent"
            )}
            aria-label="Main navigation"
          >
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group relative rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-secondary-text transition-colors duration-200 hover:text-primary-text hover:no-underline"
              >
                {item.title}
                <span className="absolute inset-x-4 -bottom-0.5 h-px origin-left scale-x-0 brand-underline transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Button
              asChild
              variant="ghost"
              className="hidden h-10 rounded-full px-4 text-[13px] font-medium text-secondary-text hover:text-primary-text md:inline-flex"
            >
              <Link href="/auth/signin">Sign in</Link>
            </Button>
            <Button
              asChild
              className="hidden h-10 rounded-full px-5 text-[13px] font-semibold shadow-[0_10px_30px_-12px_var(--brand-glow)] transition-transform duration-200 hover:-translate-y-px md:inline-flex"
            >
              <Link href="/auth/signup">
                Start routing
                <IconArrowRight className="size-4" stroke={2} />
              </Link>
            </Button>

            <Drawer direction="right" open={isOpen} onOpenChange={setIsOpen}>
              <DrawerTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-10 rounded-full lg:hidden"
                  aria-label="Open navigation"
                >
                  <IconMenu2 className="size-5" stroke={1.75} />
                </Button>
              </DrawerTrigger>
              <DrawerContent className="h-dvh !w-full max-w-none border-l border-border bg-surface p-0 sm:!w-[400px] sm:max-w-[400px]">
                <DrawerHeader className="border-b border-border p-5 text-left">
                  <div className="flex items-center justify-between gap-4">
                    <Link
                      href="/"
                      onClick={() => setIsOpen(false)}
                      className="flex min-h-11 items-center gap-2.5 hover:no-underline"
                      aria-label="AdNet home"
                    >
                      <BrandMark />
                      <Wordmark />
                    </Link>
                    <DrawerClose asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-10 rounded-full"
                        aria-label="Close navigation"
                      >
                        <IconX className="size-5" stroke={1.75} />
                      </Button>
                    </DrawerClose>
                  </div>
                  <DrawerTitle className="sr-only">Navigation</DrawerTitle>
                </DrawerHeader>

                <nav className="grid gap-1 p-3" aria-label="Mobile navigation">
                  {navigationItems.map((item, index) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="group flex items-center justify-between rounded-2xl border border-transparent px-4 py-4 text-lg font-medium text-primary-text transition-colors duration-200 hover:border-border hover:bg-surface-secondary hover:no-underline"
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-mono text-[11px] text-brand">
                          0{index + 1}
                        </span>
                        {item.title}
                      </span>
                      <IconArrowUpRight
                        className="size-4 text-muted-text transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
                        stroke={1.75}
                      />
                    </Link>
                  ))}
                </nav>

                <DrawerFooter className="mt-auto gap-2 border-t border-border p-4">
                  <Button asChild className="h-12 rounded-full font-semibold">
                    <Link href="/auth/signup" onClick={() => setIsOpen(false)}>
                      Start routing
                      <IconArrowRight className="size-5" stroke={2} />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 rounded-full"
                  >
                    <Link href="/auth/signin" onClick={() => setIsOpen(false)}>
                      <IconLogin2 className="size-5" stroke={1.75} />
                      Sign in
                    </Link>
                  </Button>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          </div>
        </div>
      </div>
    </header>
  );
}
