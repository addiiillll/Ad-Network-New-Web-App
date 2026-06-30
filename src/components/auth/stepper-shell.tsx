"use client"

import type React from "react"
import Link from "next/link"
import { IconCheck } from "@tabler/icons-react"

import { cn } from "@/lib/utils"

export type StepMeta = { title: string; note?: string }

type StepperShellProps = {
  kicker: string
  steps: StepMeta[]
  current: number
  onStepClick?: (index: number) => void
  footer?: React.ReactNode
  children: React.ReactNode
}

export function StepperShell({ kicker, steps, current, onStepClick, footer, children }: StepperShellProps) {
  const progress = ((current + 1) / steps.length) * 100

  return (
    <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
      {/* Glassy forest backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(158deg, var(--surface) 0%, var(--background) 46%, var(--background) 100%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-24 size-[36rem] rounded-full opacity-60 blur-[120px]"
        style={{ background: "var(--brand-glow)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-40 size-[42rem] rounded-full opacity-40 blur-[150px]"
        style={{ background: "var(--brand-glow)" }}
      />
      <div className="grain pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-soft-light" aria-hidden="true" />

      <div className="relative grid min-h-screen lg:grid-cols-[minmax(340px,420px)_1fr]">
        {/* ── Glass stepper rail ── */}
        <aside className="relative hidden flex-col justify-between border-r border-border/60 bg-surface/35 p-10 backdrop-blur-xl xl:p-12 lg:flex">
          <div>
            <BrandLink />
            <div className="mt-14">
              <span className="eyebrow">{kicker}</span>
              <ol className="mt-8">
                {steps.map((item, i) => {
                  const state = i < current ? "done" : i === current ? "active" : "todo"
                  const clickable = Boolean(onStepClick) && i < current
                  return (
                    <li key={item.title} className="relative flex gap-4 pb-9 last:pb-0">
                      {i < steps.length - 1 ? (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute left-4 top-9 h-[calc(100%-1.5rem)] w-px -translate-x-1/2 transition-colors duration-300",
                            i < current ? "bg-brand" : "bg-border"
                          )}
                        />
                      ) : null}
                      <button
                        type="button"
                        onClick={() => clickable && onStepClick?.(i)}
                        disabled={!clickable}
                        className={cn(
                          "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border text-sm font-medium transition-colors duration-300",
                          state === "done" && "border-brand bg-brand text-[#08140C]",
                          state === "active" && "border-brand text-brand",
                          state === "todo" && "border-border text-muted-text",
                          clickable && "cursor-pointer"
                        )}
                        aria-current={state === "active" ? "step" : undefined}
                      >
                        {state === "done" ? <IconCheck className="size-4" stroke={2.5} /> : i + 1}
                      </button>
                      <div className="pt-0.5">
                        <p
                          className={cn(
                            "font-display text-base font-medium transition-colors duration-300",
                            state === "todo" ? "text-muted-text" : "text-primary-text"
                          )}
                        >
                          {item.title}
                        </p>
                        {item.note ? <p className="mt-0.5 text-sm text-muted-text">{item.note}</p> : null}
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>

          {footer ? <div className="relative">{footer}</div> : <span />}
        </aside>

        {/* ── Content ── */}
        <section className="relative flex min-h-screen flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-border/60 bg-surface/40 px-5 py-4 backdrop-blur-xl sm:px-8 lg:hidden">
            <BrandLink compact />
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-text">
              Step {current + 1} / {steps.length}
            </span>
          </div>
          <div className="h-0.5 w-full bg-border lg:hidden">
            <div className="h-full bg-brand transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>

          <div className="flex flex-1 flex-col overflow-y-auto">
            <div className="m-auto w-full max-w-[580px] px-5 py-10 sm:px-8 lg:py-12">
              <div className="rounded-3xl border border-border/60 bg-surface/40 p-6 shadow-[0_40px_120px_-50px_var(--brand-glow)] backdrop-blur-xl sm:p-9">
                {children}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

function BrandLink({ compact }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 hover:no-underline" aria-label="AdNet home">
      <span className="flex size-9 items-center justify-center rounded-[11px] bg-brand text-[#08140C]">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
          <circle cx="5" cy="6" r="2" fill="currentColor" />
          <circle cx="5" cy="18" r="2" fill="currentColor" />
          <circle cx="19" cy="12" r="2.4" fill="currentColor" />
          <path d="M7 6.6c5 1.2 5 4.2 9.4 5.1M7 17.4c5-1.2 5-4.2 9.4-5.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
      <span className="flex items-baseline gap-2">
        <span className="font-display text-xl font-semibold tracking-tight text-primary-text">AdNet</span>
        {!compact ? <span className="text-[9.5px] uppercase tracking-[0.28em] text-muted-text">Exchange</span> : null}
      </span>
    </Link>
  )
}
