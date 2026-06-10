"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import { IconCreditCard, IconLock, IconUserCheck } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

type ApprovalState = {
  loading: boolean
  approved: boolean
}

export default function AdvertiserDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { data: session, status } = useSession()
  const [approval, setApproval] = useState<ApprovalState>({
    loading: true,
    approved: false,
  })

  const isOpenRoute =
    pathname === "/dashboard/advertiser" ||
    pathname === "/dashboard/advertiser/billing" ||
    pathname.startsWith("/dashboard/advertiser/billing/")

  useEffect(() => {
    if (status === "loading") return

    if (session?.user.role !== "ADVERTISER") {
      setApproval({ loading: false, approved: false })
      return
    }

    let mounted = true

    async function checkApproval() {
      try {
        const response = await fetch("/api/advertiser/dashboard")
        const data = await response.json()

        if (!mounted) return

        setApproval({
          loading: false,
          approved: Boolean(data?.stats?.adminVerified),
        })
      } catch {
        if (!mounted) return
        setApproval({ loading: false, approved: false })
      }
    }

    checkApproval()

    return () => {
      mounted = false
    }
  }, [session?.user.role, status])

  if (isOpenRoute || approval.approved || session?.user.role !== "ADVERTISER") {
    return children
  }

  if (approval.loading || status === "loading") {
    return <ApprovalGateSkeleton />
  }

  return <ApprovalGate />
}

function ApprovalGate() {
  return (
    <div className="space-y-6">
      <Card className="rounded-xl border-warning/30 bg-surface p-6 shadow-none md:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex gap-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-lg border border-warning/40 bg-warning/10">
              <IconLock className="size-6 text-warning" stroke={1.75} />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Approval required
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-primary-text">
                This exchange module is locked
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                Campaigns, ads, analytics, pacing, and frequency controls become available after operations approves your advertiser account.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
            <Button asChild className="h-11 rounded-md bg-brand text-primary-foreground hover:bg-brand-hover">
              <Link href="/dashboard/advertiser">
                <IconUserCheck className="size-4" stroke={1.75} />
                Open verification
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11 rounded-md border-border">
              <Link href="/dashboard/advertiser/billing">
                <IconCreditCard className="size-4" stroke={1.75} />
                Review billing
              </Link>
            </Button>
          </div>
        </div>
      </Card>

      <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
          {["Verification", "Billing readiness", "Operations approval"].map((item, index) => (
            <div key={item} className="bg-surface p-5">
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Step {index + 1}
              </p>
              <p className="mt-2 text-sm font-semibold text-primary-text">{item}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function ApprovalGateSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="h-[420px] animate-pulse rounded-xl bg-surface-secondary" />
    </div>
  )
}
