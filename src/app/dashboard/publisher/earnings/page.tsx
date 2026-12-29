"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Loader, Spinner } from "@/components/ui/loader"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import {
  IndianRupee,
  TrendingUp,
  Calendar as CalendarIcon,
  Download,
  CreditCard,
} from "lucide-react"
import { format, subDays } from "date-fns"
import { toast } from "sonner"

import { cn } from "@/lib/utils"

interface EarningsData {
  date: string
  earnings: number
  clicks: number
}

interface PayoutHistory {
  id: string
  amount: number
  status: "pending" | "processing" | "completed" | "failed"
  requestedAt: Date
  processedAt: Date | null
  method: string
}

const chartConfig = {
  earnings: { label: "Earnings", color: "var(--brand)" },
}

const axisTick = { fill: "var(--muted-text)", fontSize: 11 }

const statusStyles: Record<string, string> = {
  completed: "border-brand/30 bg-brand/10 text-brand",
  processing: "border-border bg-surface-secondary text-secondary-text",
  pending: "border-warning/30 bg-warning/10 text-warning",
  failed: "border-danger/30 bg-danger/10 text-danger",
}

const methodLabels: Record<string, string> = {
  paypal: "PayPal",
  bank: "Bank transfer",
  stripe: "Stripe",
}

export default function EarningsPage() {
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: subDays(new Date(), 30),
    to: new Date(),
  })
  const [earningsData, setEarningsData] = useState<EarningsData[]>([])
  const [payoutHistory, setPayoutHistory] = useState<PayoutHistory[]>([])
  const [currentBalance, setCurrentBalance] = useState(0)
  const [minimumPayout, setMinimumPayout] = useState(50)
  const [nextPayoutDate, setNextPayoutDate] = useState<Date | null>(null)
  const [initialLoad, setInitialLoad] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [isRequesting, setIsRequesting] = useState(false)

  useEffect(() => {
    fetchEarnings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange])

  const fetchEarnings = async () => {
    try {
      setIsLoading(true)
      const params = new URLSearchParams({
        from: dateRange.from.toISOString(),
        to: dateRange.to.toISOString(),
      })
      const response = await fetch(`/api/publisher/earnings?${params}`)
      if (!response.ok) throw new Error("Failed to load earnings")
      const data = await response.json()
      setEarningsData(
        (data.earnings || []).map((d: any) => ({
          date: format(new Date(d.date), "MMM dd"),
          earnings: d.earnings,
          clicks: d.clicks,
        }))
      )
      setPayoutHistory(
        (data.payouts || []).map((p: any) => ({
          id: p.id,
          amount: p.amount,
          status: p.status,
          method: methodLabels[p.method] || p.method,
          requestedAt: new Date(p.requestedAt),
          processedAt: p.processedAt ? new Date(p.processedAt) : null,
        }))
      )
      setCurrentBalance(data.balance ?? 0)
      setMinimumPayout(data.minimumPayout ?? 50)
      setNextPayoutDate(data.nextPayoutDate ? new Date(data.nextPayoutDate) : null)
    } catch (error) {
      console.error("Failed to fetch earnings:", error)
      toast.error("Failed to load earnings")
    } finally {
      setIsLoading(false)
      setInitialLoad(false)
    }
  }

  const requestPayout = async () => {
    try {
      setIsRequesting(true)
      const response = await fetch("/api/publisher/earnings", { method: "POST" })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to request payout")
      toast.success("Payout requested")
      await fetchEarnings()
    } catch (error: any) {
      console.error("Failed to request payout:", error)
      toast.error(error.message || "Failed to request payout")
    } finally {
      setIsRequesting(false)
    }
  }

  const totalEarnings = earningsData.reduce((sum, day) => sum + day.earnings, 0)
  const lastPayoutAmount =
    payoutHistory
      .filter((p) => p.status === "completed")
      .sort((a, b) => b.requestedAt.getTime() - a.requestedAt.getTime())[0]?.amount || 0

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount)

  const canRequestPayout = currentBalance >= minimumPayout
  const thresholdPct = Math.min((currentBalance / minimumPayout) * 100, 100)

  const exportCsv = () => {
    if (!earningsData.length) return
    const headers = ["date", "earnings", "clicks"]
    const rows = earningsData.map((d) => [d.date, d.earnings, d.clicks].join(","))
    const csv = [headers.join(","), ...rows].join("\n")
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `earnings-${format(dateRange.from, "yyyy-MM-dd")}_${format(dateRange.to, "yyyy-MM-dd")}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  if (initialLoad) {
    return <Loader label="Loading earnings" fullscreen />
  }

  const stats = [
    { label: "Available", value: formatCurrency(currentBalance), sub: "Liquid balance", icon: IndianRupee },
    { label: "Earned in range", value: formatCurrency(totalEarnings), sub: "Selected period", icon: TrendingUp },
    {
      label: "Next payout",
      value: nextPayoutDate ? format(nextPayoutDate, "MMM dd") : "—",
      sub: "Scheduled",
      icon: CalendarIcon,
    },
    { label: "Last payout", value: formatCurrency(lastPayoutAmount), sub: "Most recent", icon: CreditCard },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Publisher · Earnings</span>
          <h1 className="mt-2.5 font-display text-3xl font-medium tracking-tight text-primary-text md:text-4xl">
            Earnings
          </h1>
          <p className="mt-1.5 text-sm text-secondary-text">Track revenue and manage payouts.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-10 rounded-full border-border px-4 text-sm font-medium">
                <CalendarIcon className="size-4" />
                {format(dateRange.from, "LLL dd")} – {format(dateRange.to, "LLL dd, y")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto rounded-2xl p-0" align="end">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateRange.from}
                selected={dateRange}
                onSelect={(range) => {
                  if (range?.from && range?.to) setDateRange({ from: range.from, to: range.to })
                }}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
          <Button
            variant="outline"
            onClick={exportCsv}
            disabled={!earningsData.length}
            className="h-10 rounded-full border-border px-4 text-sm font-medium"
          >
            <Download className="size-4" />
            Export
          </Button>
        </div>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="rounded-2xl border border-border bg-surface p-6 transition-colors duration-200 hover:border-brand/40">
              <div className="flex items-center justify-between">
                <span className="eyebrow">{item.label}</span>
                <Icon className="size-4 text-muted-text" />
              </div>
              <p className="mt-5 font-display text-2xl font-semibold tracking-tight text-primary-text md:text-3xl">
                {item.value}
              </p>
              <p className="mt-1.5 text-sm text-secondary-text">{item.sub}</p>
            </div>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Earnings trend */}
          <section className="rounded-2xl border border-border bg-surface">
            <header className="border-b border-border px-6 py-5">
              <h2 className="font-display text-lg font-medium text-primary-text">Earnings trend</h2>
              <p className="mt-0.5 text-xs text-muted-text">Daily earnings over the selected range</p>
            </header>
            <div className="p-4 md:p-6">
              {earningsData.length === 0 ? (
                <div className="flex h-[280px] items-center justify-center">
                  {isLoading ? (
                    <Loader label="Loading" className="h-auto" />
                  ) : (
                    <p className="text-sm text-secondary-text">No earnings in this range yet.</p>
                  )}
                </div>
              ) : (
                <ChartContainer config={chartConfig} className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={earningsData} margin={{ left: -8, right: 8, top: 8 }}>
                      <defs>
                        <linearGradient id="colorEarn" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={axisTick} dy={8} />
                      <YAxis axisLine={false} tickLine={false} tick={axisTick} width={56} />
                      <ChartTooltip content={<ChartTooltipContent className="rounded-xl border-border bg-surface" />} />
                      <Area type="monotone" dataKey="earnings" stroke="var(--brand)" strokeWidth={2.5} fill="url(#colorEarn)" fillOpacity={1} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartContainer>
              )}
            </div>
          </section>

          {/* Payout history */}
          <section className="overflow-hidden rounded-2xl border border-border bg-surface">
            <header className="border-b border-border px-6 py-5">
              <h2 className="font-display text-lg font-medium text-primary-text">Payout history</h2>
              <p className="mt-0.5 text-xs text-muted-text">Your past and pending settlements</p>
            </header>
            {payoutHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <span className="eyebrow">No payouts yet</span>
                <p className="mt-3 max-w-xs text-sm leading-6 text-secondary-text">
                  Once you request a payout it will appear here with its settlement status.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="h-11 px-6 text-xs font-medium uppercase tracking-wider text-muted-text">Amount</TableHead>
                      <TableHead className="h-11 text-xs font-medium uppercase tracking-wider text-muted-text">Status</TableHead>
                      <TableHead className="h-11 text-xs font-medium uppercase tracking-wider text-muted-text">Method</TableHead>
                      <TableHead className="h-11 text-xs font-medium uppercase tracking-wider text-muted-text">Requested</TableHead>
                      <TableHead className="h-11 px-6 text-xs font-medium uppercase tracking-wider text-muted-text">Processed</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payoutHistory.map((payout) => (
                      <TableRow key={payout.id} className="border-border transition-colors hover:bg-surface-secondary/40">
                        <TableCell className="px-6 py-4 text-sm font-semibold text-primary-text">{formatCurrency(payout.amount)}</TableCell>
                        <TableCell className="py-4">
                          <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize", statusStyles[payout.status])}>
                            {payout.status}
                          </span>
                        </TableCell>
                        <TableCell className="py-4 text-sm text-secondary-text">{payout.method}</TableCell>
                        <TableCell className="py-4 text-sm text-secondary-text">{format(payout.requestedAt, "MMM dd, yyyy")}</TableCell>
                        <TableCell className="px-6 py-4 text-sm text-secondary-text">
                          {payout.processedAt ? format(payout.processedAt, "MMM dd, yyyy") : <span className="text-muted-text">In queue</span>}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </section>
        </div>

        {/* Side */}
        <div className="space-y-6">
          {/* Request payout */}
          <section className="rounded-2xl border border-border bg-surface p-6">
            <span className="eyebrow">Request a payout</span>
            <div className="mt-5 rounded-xl border border-border bg-surface-secondary/40 p-4">
              <div className="flex items-end justify-between">
                <span className="text-sm text-secondary-text">Available</span>
                <span className="font-display text-2xl font-semibold text-primary-text">{formatCurrency(currentBalance)}</span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-border">
                <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${thresholdPct}%` }} />
              </div>
              <p className="mt-2 text-xs text-muted-text">
                {canRequestPayout
                  ? "Minimum threshold reached."
                  : `${formatCurrency(minimumPayout - currentBalance)} to reach the ${formatCurrency(minimumPayout)} minimum.`}
              </p>
            </div>
            <Button
              onClick={requestPayout}
              disabled={!canRequestPayout || isRequesting}
              className="mt-5 h-12 w-full rounded-full text-sm font-semibold"
            >
              {isRequesting ? <Spinner size="sm" /> : null}
              Request payout
            </Button>
          </section>

          {/* Auto payout info */}
          <section className="rounded-2xl border border-border bg-surface p-6">
            <span className="eyebrow">Automatic payouts</span>
            <div className="mt-4 flex items-center justify-between border-b border-border pb-3.5">
              <span className="text-sm text-secondary-text">Next run</span>
              <span className="text-sm font-medium text-primary-text">
                {nextPayoutDate ? format(nextPayoutDate, "MMM dd, yyyy") : "—"}
              </span>
            </div>
            <p className="mt-4 text-sm leading-6 text-secondary-text">
              Settlements run automatically on the 1st and 15th of each month for balances above{" "}
              {formatCurrency(minimumPayout)}.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
