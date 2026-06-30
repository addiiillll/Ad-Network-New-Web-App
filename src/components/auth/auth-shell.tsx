"use client"

import type React from "react"
import Link from "next/link"
import { motion, type Transition } from "framer-motion"
import { IconArrowLeft } from "@tabler/icons-react"

import { cn } from "@/lib/utils"

const revealTransition: Transition = { duration: 0.5, ease: [0.22, 1, 0.36, 1] }

const reveal = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: revealTransition,
}

const authPhotoUrl =
  "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1600&q=85"

type AuthShellProps = {
  eyebrow: string
  title: string
  description: string
  children: React.ReactNode
  compact?: boolean
}

export function AuthShell({ eyebrow, title, description, children, compact }: AuthShellProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="relative grid min-h-screen lg:grid-cols-[1.05fr_minmax(440px,560px)]">
        {/* ── Editorial brand panel ── */}
        <section className="relative hidden overflow-hidden border-r border-border lg:block">
          <img
            src={authPhotoUrl}
            alt=""
            aria-hidden="true"
            className="img-rich absolute inset-0 size-full"
          />
          <div className="forest-tint absolute inset-0" aria-hidden="true" />
          <div
            className="absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(180deg, color-mix(in srgb, var(--background) 55%, transparent) 0%, color-mix(in srgb, var(--background) 35%, transparent) 40%, color-mix(in srgb, var(--background) 88%, transparent) 100%)",
            }}
          />
          <div className="grain pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-soft-light" aria-hidden="true" />

          <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
            <Link href="/" className="flex items-center gap-2.5 hover:no-underline" aria-label="AdNet home">
              <BrandMark />
              <span className="flex items-baseline gap-2">
                <span className="font-display text-xl font-semibold tracking-tight text-primary-text">AdNet</span>
                <span className="text-[9.5px] uppercase tracking-[0.28em] text-muted-text">Exchange</span>
              </span>
            </Link>

            <div className="max-w-md">
              <p className="font-display text-3xl font-light leading-[1.18] tracking-tight text-balance text-primary-text xl:text-[2.6rem]">
                A transparent home for{" "}
                <span className="italic text-brand">advertising revenue</span>.
              </p>
              <div className="mt-8 flex items-center gap-4">
                <span className="h-px w-10 bg-brand" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-text">
                  Publisher · Advertiser · Admin
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Form panel ── */}
        <section className="relative flex min-h-screen items-center justify-center px-5 py-12 sm:px-8 md:px-10">
          <Link
            href="/"
            className="absolute left-5 top-5 z-10 flex items-center gap-2.5 hover:no-underline sm:left-8 lg:hidden"
            aria-label="AdNet home"
          >
            <BrandMark />
            <span className="font-display text-lg font-semibold tracking-tight text-primary-text">AdNet</span>
          </Link>
          <Link
            href="/"
            className="absolute right-5 top-5 z-10 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-muted-text transition-colors hover:text-primary-text hover:no-underline sm:right-8"
          >
            <IconArrowLeft className="size-4" stroke={1.75} />
            Home
          </Link>

          <motion.div
            className={cn("w-full pt-14 lg:pt-0", compact ? "max-w-[400px]" : "max-w-[440px]")}
            {...reveal}
          >
            <div className="mb-9 space-y-4">
              <span className="eyebrow">{eyebrow}</span>
              <h1 className="font-display text-4xl font-medium leading-[1.02] tracking-tight text-balance text-primary-text">
                {title}
              </h1>
              <p className="text-base leading-7 text-secondary-text">{description}</p>
            </div>

            {children}
          </motion.div>
        </section>
      </div>
    </main>
  )
}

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
  )
}
