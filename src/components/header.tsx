"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconArrowRight,
  IconChartBar,
  IconLogin2,
  IconMenu2,
  IconNetwork,
  IconRoute,
  IconX,
} from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

const navigationItems = [
  { title: "Publishers", href: "/#publishers", description: "Supply, sites, revenue, and payments." },
  { title: "Advertisers", href: "/#advertisers", description: "Demand, campaigns, reach, and conversions." },
  { title: "Pricing", href: "/pricing", description: "Transparent marketplace pricing." },
  { title: "Resources", href: "/resources", description: "Exchange guides and product updates." },
];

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
        "fixed top-0 z-50 w-full transition-colors duration-150",
        scrolled
          ? "border-b border-border bg-surface/95 shadow-sm backdrop-blur dark:shadow-none"
          : "bg-transparent"
      )}
    >
      <div className="page-container">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-3 text-primary-text hover:no-underline"
            aria-label="AdNet home"
          >
            <span className="flex size-10 items-center justify-center rounded-md border border-border bg-surface text-brand">
              <IconNetwork className="size-5" stroke={1.75} />
            </span>
            <span className="text-base font-semibold">AdNet</span>
          </Link>

          <div className="hidden items-center gap-2 rounded-lg border border-border bg-surface/90 p-1 shadow-sm dark:shadow-none lg:flex">
            <nav className="flex items-center gap-1" aria-label="Main navigation">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex min-h-10 items-center rounded-md px-4 text-sm font-medium text-secondary-text transition-colors duration-150 hover:bg-surface-secondary hover:text-primary-text hover:no-underline"
                >
                  {item.title}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            
            <ThemeToggle />
            <Button asChild variant="ghost" className="hidden h-11 rounded-md px-4 md:inline-flex">
              <Link href="/auth/signin">Login</Link>
            </Button>
            <Button asChild className="hidden h-11 rounded-md px-5 font-semibold md:inline-flex">
              <Link href="/auth/signup">Get Started</Link>
            </Button>

            <Drawer direction="left" open={isOpen} onOpenChange={setIsOpen}>
              <DrawerTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-11 rounded-md lg:hidden"
                  aria-label="Open navigation"
                >
                  <IconMenu2 className="size-5" stroke={1.75} />
                </Button>
              </DrawerTrigger>
              <DrawerContent className="h-dvh !w-full max-w-none border-r border-border bg-surface p-0 sm:!w-[420px] sm:max-w-[420px]">
                <DrawerHeader className="border-b border-border p-4 text-left">
                  <div className="flex items-center justify-between gap-4">
                    <Link
                      href="/"
                      onClick={() => setIsOpen(false)}
                      className="flex min-h-11 items-center gap-3 text-primary-text hover:no-underline"
                      aria-label="AdNet home"
                    >
                      <span className="flex size-10 items-center justify-center rounded-md border border-border bg-surface-secondary text-brand">
                        <IconNetwork className="size-5" stroke={1.75} />
                      </span>
                      <span className="text-base font-semibold">AdNet</span>
                    </Link>
                    <DrawerClose asChild>
                      <Button variant="ghost" size="icon" className="size-11 rounded-md" aria-label="Close navigation">
                        <IconX className="size-5" stroke={1.75} />
                      </Button>
                    </DrawerClose>
                  </div>
                  <DrawerTitle className="mt-8 text-2xl font-semibold text-primary-text">
                    Route through the exchange.
                  </DrawerTitle>
                  <DrawerDescription className="mt-2 max-w-sm text-sm leading-6 text-secondary-text">
                    Move between publisher supply, advertiser demand, pricing, and resources.
                  </DrawerDescription>
                </DrawerHeader>

                <nav className="grid gap-2 p-4" aria-label="Mobile navigation">
                  {navigationItems.map((item, index) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="group grid min-h-20 grid-cols-[40px_1fr_20px] items-center gap-4 rounded-lg border border-border bg-surface-secondary p-4 transition-colors duration-150 hover:bg-surface hover:no-underline"
                    >
                      <span className="flex size-10 items-center justify-center rounded-md border border-border bg-surface text-brand">
                        {index % 2 === 0 ? <IconRoute className="size-5" stroke={1.75} /> : <IconChartBar className="size-5" stroke={1.75} />}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-primary-text">{item.title}</span>
                        <span className="mt-1 block text-xs leading-5 text-secondary-text">{item.description}</span>
                      </span>
                      <IconArrowRight className="size-5 text-muted-text transition-transform duration-150 group-hover:translate-x-1" stroke={1.75} />
                    </Link>
                  ))}
                </nav>

                <DrawerFooter className="border-t border-border p-4">
                  <div className="rounded-lg border border-border bg-surface-secondary p-4">
                   
                    <p className="mt-2 text-sm leading-6 text-secondary-text">
                      Traffic, demand, and revenue stay connected in one operating surface.
                    </p>
                  </div>
                  <Button asChild className="h-12 rounded-md font-semibold">
                    <Link href="/auth/signup" onClick={() => setIsOpen(false)}>
                      Get Started
                      <IconArrowRight className="size-5" stroke={1.75} />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-12 rounded-md">
                    <Link href="/auth/signin" onClick={() => setIsOpen(false)}>
                      <IconLogin2 className="size-5" stroke={1.75} />
                      Login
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
