"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconMenu2, IconX } from "@tabler/icons-react";
import { useMotionValueEvent, useScroll } from "motion/react";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

const navigationItems = [
  { title: "How it works", href: "/#how-it-works" },
  { title: "Publishers", href: "/#publishers" },
  { title: "Advertisers", href: "/#advertisers" },
  { title: "Pricing", href: "/pricing" },
  { title: "Resources", href: "/resources" },
];

const iconButton =
  "flex size-11 items-center justify-center rounded-[4px] text-primary-text transition-colors duration-200 hover:bg-primary-text/[0.07] focus-visible:outline-primary-text";

const primaryButton =
  "items-center justify-center whitespace-nowrap rounded-[4px] bg-primary-text font-medium text-background transition-[background-color,transform] duration-200 hover:bg-primary-text/85 hover:no-underline focus-visible:outline-primary-text active:translate-y-px";

export function Header() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const { scrollY } = useScroll();

  // Only flips state when the threshold is crossed, not on every scroll frame.
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8));

  const close = () => setIsOpen(false);

  return (
    <header
      className={cn(
        "fixed top-0 z-50 w-full border-b bg-background text-primary-text transition-colors duration-300",
        scrolled ? "border-border" : "border-transparent"
      )}
    >
      <div className="mx-auto flex h-[71px] max-w-[1600px] items-center gap-6 px-4 sm:px-7 lg:px-10 xl:gap-10">
        <Logo className="self-center" />

        <nav className="hidden items-center lg:flex" aria-label="Main navigation">
          {navigationItems.map((item) => {
            const isCurrent = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center whitespace-nowrap rounded-[4px] px-2.5 text-[15px] font-medium transition-colors duration-200 hover:text-primary-text hover:no-underline focus-visible:outline-primary-text xl:px-3.5",
                  isCurrent ? "text-primary-text" : "text-secondary-text"
                )}
              >
                {item.title}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle
            className={cn(iconButton, "hidden hover:text-primary-text lg:flex dark:hover:bg-primary-text/[0.07]")}
          />
          <Link
            href="/auth/signin"
            className="hidden h-11 items-center whitespace-nowrap rounded-[4px] px-3.5 text-[15px] font-medium hover:no-underline focus-visible:outline-primary-text sm:flex"
          >
            Sign in
          </Link>
          <Link href="/auth/signup" className={cn(primaryButton, "ml-2 hidden h-10 px-4 text-[15px] sm:flex")}>
            Create account
          </Link>

          <Drawer direction="right" open={isOpen} onOpenChange={setIsOpen}>
            <DrawerTrigger className={cn(iconButton, "-mr-2.5 lg:hidden")} aria-label="Open menu">
              <IconMenu2 className="size-6" stroke={1.75} />
            </DrawerTrigger>
            <DrawerContent
              aria-describedby={undefined}
              className="h-dvh !w-full !max-w-none border-0 !border-l-0 bg-background text-primary-text"
            >
              <DrawerTitle className="sr-only">Menu</DrawerTitle>
              <div className="flex h-[72px] shrink-0 items-center justify-between px-4 sm:px-7">
                <Logo onClick={close} className="self-center" />
                <DrawerClose className={cn(iconButton, "-mr-2.5")} aria-label="Close menu">
                  <IconX className="size-6" stroke={1.75} />
                </DrawerClose>
              </div>

              <nav className="flex flex-col px-4 pt-6 sm:px-7" aria-label="Mobile navigation">
                {navigationItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={close}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className="rounded-[4px] py-2.5 text-[2rem] font-semibold leading-tight tracking-[-0.03em] [font-stretch:108%] hover:no-underline focus-visible:outline-primary-text"
                  >
                    {item.title}
                  </Link>
                ))}
              </nav>

              <div className="mt-auto flex items-center gap-3 px-4 pt-6 pb-8 sm:px-7">
                <Link
                  href="/auth/signup"
                  onClick={close}
                  className={cn(primaryButton, "flex h-12 flex-1 text-base")}
                >
                  Create account
                </Link>
                <Link
                  href="/auth/signin"
                  onClick={close}
                  className="flex h-12 flex-1 items-center justify-center rounded-[4px] border border-primary-text/25 text-base font-medium hover:border-primary-text hover:no-underline focus-visible:outline-primary-text"
                >
                  Sign in
                </Link>
                <ThemeToggle
                  className={cn(iconButton, "size-12 hover:text-primary-text dark:hover:bg-primary-text/[0.07]")}
                />
              </div>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    </header>
  );
}
