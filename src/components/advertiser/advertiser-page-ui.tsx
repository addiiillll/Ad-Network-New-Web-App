"use client"

import type React from "react"
import { motion, type Transition } from "framer-motion"
import { IconAlertCircle } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export const pageTransition: Transition = { duration: 0.4, ease: "easeOut" }

type TablerIcon = React.ComponentType<{ className?: string; stroke?: number }>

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
    <motion.header
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={pageTransition}
      className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
    >
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{eyebrow}</p>
        <h1 className="text-3xl font-semibold leading-tight text-primary-text md:text-4xl">{title}</h1>
        <p className="max-w-2xl text-sm leading-6 text-secondary-text md:text-base">{description}</p>
      </div>

      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </motion.header>
  )
}

export function AdvertiserMetricCard({
  label,
  value,
  helper,
  icon: Icon,
  delay = 0,
  loading = false,
}: {
  label: string
  value: string | number
  helper: string
  icon: TablerIcon
  delay?: number
  loading?: boolean
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ ...pageTransition, delay }}>
      <Card className="min-h-36 rounded-lg border-border bg-surface p-5 shadow-none">
        <div className="flex items-start justify-between gap-4">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</p>
          <div className="grid size-10 place-items-center rounded-md border border-border bg-surface-secondary">
            <Icon className="size-5 text-brand" stroke={1.75} />
          </div>
        </div>
        <div className="mt-5">
          {loading ? (
            <div className="h-8 w-28 animate-pulse rounded-md bg-surface-secondary" />
          ) : (
            <p className="text-3xl font-semibold tracking-tight text-primary-text">{value}</p>
          )}
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{helper}</p>
        </div>
      </Card>
    </motion.div>
  )
}

export function AdvertiserStatePanel({
  icon: Icon = IconAlertCircle,
  title,
  description,
  action,
  embedded = false,
}: {
  icon?: TablerIcon
  title: string
  description: string
  action?: React.ReactNode
  embedded?: boolean
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-border bg-surface p-8 text-center",
        embedded ? "min-h-72 border-0" : "min-h-[480px]"
      )}
    >
      <div className="grid size-14 place-items-center rounded-lg border border-border bg-surface-secondary">
        <Icon className="size-7 text-brand" stroke={1.75} />
      </div>
      <h2 className="mt-5 text-xl font-semibold text-primary-text">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}

export function AdvertiserTableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="grid gap-4 p-5 md:grid-cols-[repeat(var(--columns),minmax(0,1fr))]" style={{ "--columns": columns } as React.CSSProperties}>
          {Array.from({ length: columns }).map((__, columnIndex) => (
            <div key={columnIndex} className="h-11 animate-pulse rounded-md bg-surface-secondary" />
          ))}
        </div>
      ))}
    </div>
  )
}

export function AdvertiserFilterCard({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ ...pageTransition, delay: 0.08 }}>
      <Card className="rounded-xl border-border bg-surface p-4 shadow-none md:p-5">{children}</Card>
    </motion.div>
  )
}

export function RetryButton({ onClick }: { onClick: () => void }) {
  return <Button onClick={onClick}>Retry</Button>
}
