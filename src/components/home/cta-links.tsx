import Link from "next/link";

import { cn } from "@/lib/utils";

const base =
  "inline-flex h-12 items-center justify-center whitespace-nowrap rounded-md px-6 text-base font-medium transition-[background-color,border-color,transform] duration-200 hover:no-underline active:translate-y-px";

export function SellLink({ className }: { className?: string }) {
  return (
    <Link
      href="/auth/signup"
      className={cn(base, "bg-primary-text text-background hover:bg-primary-text/85", className)}
    >
      Sell ad space
    </Link>
  );
}

export function BuyLink({ className }: { className?: string }) {
  return (
    <Link
      href="/auth/signup"
      className={cn(base, "border border-primary-text/25 hover:border-primary-text", className)}
    >
      Buy ad space
    </Link>
  );
}
