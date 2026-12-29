import Link from "next/link";

import { cn } from "@/lib/utils";

/** A lowercase "a" whose counter is an open 300x250 ad slot. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={cn("size-7 shrink-0", className)} aria-hidden="true">
      <path d="M14 0a14 14 0 1 0 0 28h14V14A14 14 0 0 0 14 0Z" className="fill-mark" />
      <rect x="7.4" y="8.5" width="13.2" height="11" className="fill-mark-slot" />
    </svg>
  );
}

/** Mark and wordmark, linked home. */
export function Logo({ onClick, className }: { onClick?: () => void; className?: string }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="AdNet home"
      className={cn("inline-flex min-h-11 items-center gap-2.5 self-start rounded-md hover:no-underline", className)}
    >
      <LogoMark />
      <span className="font-display text-[1.375rem] font-semibold leading-none text-primary-text">AdNet</span>
    </Link>
  );
}
