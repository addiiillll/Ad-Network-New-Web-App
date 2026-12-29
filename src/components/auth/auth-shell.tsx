import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { IconArrowLeft } from "@tabler/icons-react"

import { Logo } from "@/components/logo"
import { cn } from "@/lib/utils"

type AuthShellProps = {
  title: string
  description: string
  children: React.ReactNode
  compact?: boolean
}

export function AuthShell({ title, description, children, compact }: AuthShellProps) {
  return (
    <main className="grid min-h-dvh bg-background text-foreground lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="flex min-h-dvh flex-col px-4 pb-10 sm:px-7 lg:px-10">
        <div className="flex h-[72px] shrink-0 items-center justify-between">
          <Logo className="self-center" />
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-[15px] font-medium text-secondary-text transition-colors hover:text-primary-text hover:no-underline"
          >
            <IconArrowLeft className="size-4" stroke={1.75} />
            Home
          </Link>
        </div>

        <div className={cn("m-auto w-full py-8", compact ? "max-w-[400px]" : "max-w-[440px]")}>
          <div className="mb-8">
            <h1 className="font-display text-4xl font-semibold leading-[1.05] text-balance text-primary-text">
              {title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-secondary-text">{description}</p>
          </div>

          {children}
        </div>
      </section>

      <div className="sticky top-0 hidden h-dvh p-4 pl-0 lg:block">
        <div className="relative size-full overflow-hidden rounded-md">
          <Image
            src="/images/home/sign-in.jpg"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 0px"
            className="object-cover object-bottom"
          />
        </div>
      </div>
    </main>
  )
}
