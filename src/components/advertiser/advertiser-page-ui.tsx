"use client"

import type React from "react"
import type { Transition } from "framer-motion"

import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import { cn } from "@/lib/utils"

// Kept for backward-compatibility with pages that still animate table rows.
export const pageTransition: Transition = { duration: 0.4, ease: "easeOut" }

type IconType = React.ComponentType<{ className?: string }>

export function AdvertiserPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string
  title: string
  description: string
  actions?: React.ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="mt-2.5 font-display text-3xl font-semibold tracking-tight text-primary-text md:text-4xl">
          {title}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-secondary-text">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}

export function AdvertiserMetricCard({
  label,
  value,
  helper,
  icon: Icon,
  loading = false,
}: {
  label: string
  value: string | number
  helper: string
  icon: IconType
  delay?: number
  loading?: boolean
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 transition-colors duration-200 hover:border-brand/40">
      <div className="flex items-center justify-between">
        <span className="eyebrow">{label}</span>
        <Icon className="size-4 text-muted-text" />
      </div>
      {loading ? (
        <div className="mt-5 h-8 w-24 animate-pulse rounded-md bg-surface-secondary" />
      ) : (
        <p className="mt-5 font-display text-2xl font-semibold tracking-tight text-primary-text md:text-3xl">
          {value}
        </p>
      )}
      <p className="mt-1.5 text-sm text-secondary-text">{helper}</p>
    </div>
  )
}

export function AdvertiserStatePanel({
  icon: Icon,
  title,
  description,
  action,
  embedded = false,
}: {
  icon?: IconType
  title: string
  description: string
  action?: React.ReactNode
  embedded?: boolean
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6 text-center",
        embedded ? "min-h-72" : "min-h-[420px] rounded-2xl border border-border bg-surface"
      )}
    >
      {Icon ? <Icon className="size-6 text-muted-text" /> : null}
      <h2 className={cn("font-display text-xl font-semibold text-primary-text", Icon && "mt-4")}>{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-secondary-text">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}

export function AdvertiserTableSkeleton() {
  return <Loader label="Loading" />
}

export function AdvertiserFilterCard({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-border bg-surface p-4 md:p-5">{children}</div>
}

export function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <Button onClick={onClick} className="h-10 rounded-md px-5 text-sm font-semibold">
      Retry
    </Button>
  )
}
