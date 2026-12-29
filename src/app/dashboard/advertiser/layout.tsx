"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import { CreditCard, Lock, UserCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import { cn } from "@/lib/utils"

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
    return <Loader label="Checking access" fullscreen />
  }

  return <ApprovalGate />
}

function ApprovalGate() {
  const steps = ["Verification", "Balance", "Approval"]

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-warning/30 bg-warning/[0.05] p-6 md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-warning/30 bg-warning/10 text-warning">
              <Lock className="size-5" />
            </span>
            <div>
              <span className="eyebrow text-warning">Approval required</span>
              <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-primary-text md:text-3xl">
                This page is locked
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-6 text-secondary-text">
                Campaigns, ads and analytics open once we approve your account.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
            <Button asChild className="h-11 rounded-md px-6 text-sm font-semibold">
              <Link href="/dashboard/advertiser">
                <UserCheck className="size-4" />
                Open verification
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11 rounded-md border-border px-6 text-sm font-medium">
              <Link href="/dashboard/advertiser/billing">
                <CreditCard className="size-4" />
                Review billing
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="grid md:grid-cols-3">
          {steps.map((item, index) => (
            <div
              key={item}
              className={cn(
                "p-6",
                index !== steps.length - 1 && "border-b border-border md:border-b-0 md:border-r"
              )}
            >
              <p className="text-sm font-medium text-primary-text">{item}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
