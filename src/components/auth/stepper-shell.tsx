"use client"

import type React from "react"
import { IconCheck } from "@tabler/icons-react"

import { Logo } from "@/components/logo"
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
  return (
    <main className="grid min-h-dvh bg-background text-foreground lg:grid-cols-[minmax(320px,400px)_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col justify-between border-r border-border bg-surface px-10 pb-10 lg:flex">
        <div>
          <div className="flex h-[72px] items-center">
            <Logo className="self-center" />
          </div>
          <p className="mt-10 font-display text-3xl font-semibold leading-tight text-primary-text">{kicker}</p>
          <ol className="mt-8 grid gap-1">
            {steps.map((item, i) => {
              const state = i < current ? "done" : i === current ? "active" : "todo"
              const clickable = Boolean(onStepClick) && i < current
              return (
                <li key={item.title}>
                  <button
                    type="button"
                    onClick={() => clickable && onStepClick?.(i)}
                    disabled={!clickable}
                    aria-current={state === "active" ? "step" : undefined}
                    className={cn(
                      "flex w-full items-center gap-4 rounded-md px-3 py-3 text-left transition-colors duration-200",
                      state === "active" && "bg-open text-on-open",
                      state === "done" && "text-primary-text",
                      state === "todo" && "text-muted-text",
                      clickable && "cursor-pointer hover:bg-surface-secondary"
                    )}
                  >
                    <span className="grid w-5 shrink-0 place-items-center text-base font-semibold">
                      {state === "done" ? <IconCheck className="size-5" stroke={2.25} aria-label="Done" /> : i + 1}
                    </span>
                    <span>
                      <span className="block text-base font-semibold leading-tight">{item.title}</span>
                      {item.note ? <span className="mt-0.5 block text-sm">{item.note}</span> : null}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        {footer ? <div>{footer}</div> : null}
      </aside>

      <section className="flex min-h-dvh flex-col">
        <div className="lg:hidden">
          <div className="flex h-[72px] items-center justify-between px-4 sm:px-7">
            <Logo className="self-center" />
            <span className="text-sm font-medium text-secondary-text">
              Step {current + 1} of {steps.length}
            </span>
          </div>
          <div className="flex gap-1.5 px-4 sm:px-7" aria-hidden="true">
            {steps.map((item, i) => (
              <span
                key={item.title}
                className={cn("h-1.5 flex-1 rounded-sm", i <= current ? "bg-primary-text" : "bg-border")}
              />
            ))}
          </div>
        </div>

        <div className="m-auto w-full max-w-[580px] px-4 py-10 sm:px-7 lg:py-12">{children}</div>
      </section>
    </main>
  )
}
