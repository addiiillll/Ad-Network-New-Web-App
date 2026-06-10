"use client"

import type React from "react"
import Link from "next/link"
import { motion, type Transition } from "framer-motion"
import { IconArrowLeft } from "@tabler/icons-react"

import { cn } from "@/lib/utils"

const revealTransition: Transition = { duration: 0.4, ease: "easeOut" }

const reveal = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: revealTransition,
}

const authPhotoUrl =
  "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&q=85"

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
      <div className="pointer-events-none absolute inset-0 flow-grid-soft opacity-[0.03]" aria-hidden="true" />
      <div className="relative grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(420px,560px)]">
        <section className="relative order-2 hidden overflow-hidden border-r border-border bg-surface-secondary lg:order-1 lg:block">
          <img
            src={authPhotoUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-background/18 dark:bg-background/28" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-0 flow-grid opacity-[0.03]" aria-hidden="true" />

          <div className="absolute left-8 top-8 z-10 flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3">
            <BrandMark />
            <span className="text-sm font-semibold tracking-wide text-primary-text">AdNet Exchange</span>
          </div>

          <motion.div
            className="absolute bottom-8 left-8 z-10 max-w-md rounded-lg border border-border bg-surface p-6"
            {...reveal}
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-widest text-muted-foreground">{eyebrow}</p>
            <h2 className="text-2xl font-semibold leading-tight text-primary-text">
              Exchange access for trusted traffic operators.
            </h2>
            <p className="mt-3 text-sm leading-6 text-secondary-text">
              Secure entry for publisher supply, advertiser demand, and operational review.
            </p>
          </motion.div>
        </section>

        <section className="relative order-1 flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 md:px-8 lg:order-2">
          <div className="absolute left-4 top-4 z-10 flex items-center gap-3 sm:left-6 md:left-8 lg:hidden">
            <BrandMark />
            <span className="text-sm font-semibold text-primary-text">AdNet Exchange</span>
          </div>
          <Link
            href="/"
            className="absolute right-4 top-4 z-10 inline-flex min-h-11 items-center gap-2 rounded-sm px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary-text sm:right-6 md:right-8"
          >
            <IconArrowLeft className="size-4" stroke={1.75} />
            Home
          </Link>

          <motion.div
            className={cn("w-full max-w-[420px] pt-16 lg:pt-0", compact && "max-w-[420px]")}
            {...reveal}
          >
            <div className="mb-8 rounded-lg border border-border bg-surface p-4 lg:hidden">
              <div className="mb-4 h-24 overflow-hidden rounded-md border border-border bg-surface-secondary">
                <MiniFlowGrid />
              </div>
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{eyebrow}</p>
            </div>

            <div className="mb-8 space-y-3">
              <h1 className="text-3xl font-semibold leading-tight text-primary-text">{title}</h1>
              <p className="text-base leading-6 text-secondary-text">{description}</p>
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
    <div className="grid size-10 place-items-center rounded-md border border-border bg-surface">
      <svg viewBox="0 0 40 40" className="size-7 text-brand" aria-hidden="true">
        <path d="M10 13h8l4 7h8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M10 27h8l4-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="10" cy="13" r="3" fill="currentColor" />
        <circle cx="10" cy="27" r="3" fill="currentColor" />
        <circle cx="30" cy="20" r="3" fill="currentColor" />
      </svg>
    </div>
  )
}

function MiniFlowGrid({ className }: { className?: string }) {
  return (
    <svg className={cn("h-full w-full text-brand", className)} viewBox="0 0 520 300" preserveAspectRatio="none" aria-hidden="true">
      <g opacity="0.18">
        <path className="flow-path" d="M40 76 C150 76 160 145 260 145 C360 145 370 70 480 70" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path className="flow-path" d="M40 220 C145 220 165 150 260 150 C360 150 380 225 480 225" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M120 40 V260 M260 34 V266 M400 40 V260" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.55" />
        <path d="M24 76 H496 M24 150 H496 M24 225 H496" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      </g>
      {[40, 120, 260, 400, 480].map((x) =>
        [76, 150, 225].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="currentColor" opacity="0.55" />)
      )}
      <circle className="packet-route-one" r="4" fill="currentColor" />
      <circle className="packet-route-two" r="4" fill="currentColor" />
      <circle className="packet-route-three" r="4" fill="currentColor" />
    </svg>
  )
}
