"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import {
  DollarSign,
  TrendingUp,
  Calendar as CalendarIcon,
  Download,
  CreditCard,
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react"
import { format, subDays } from "date-fns"

interface EarningsData {
  date: string
  earnings: number
  impressions: number
  clicks: number
}

interface PayoutHistory {
  id: string
  amount: number
  status: "pending" | "processing" | "completed" | "failed"
  requestedAt: Date
  processedAt?: Date
  method: string
}

const chartConfig = {
  earnings: {
    label: "Earnings",
    color: "hsl(var(--chart-1))",
  },
}

export default function EarningsPage() {
  const [dateRange, setDateRange] = useState<{
    from: Date
    to: Date
  }>({
    from: subDays(new Date(), 30),
    to: new Date(),
  })
  const [earningsData, setEarningsData] = useState<EarningsData[]>([])
  const [payoutHistory, setPayoutHistory] = useState<PayoutHistory[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const currentBalance = 156.75
  const minimumPayout = 50.00
  const nextPayoutDate = new Date(2024, 2, 15) // March 15, 2024

  useEffect(() => {
    fetchEarningsData()
    fetchPayoutHistory()
  }, [dateRange])

  const fetchEarningsData = async () => {
    try {
      setIsLoading(true)
      // Mock data for now
      const mockData: EarningsData[] = []
      const days = Math.ceil((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24))

      for (let i = 0; i < days; i++) {
        const date = new Date(dateRange.from)
        date.setDate(date.getDate() + i)

        const impressions = Math.floor(Math.random() * 2000) + 500
        const clicks = Math.floor(impressions * (Math.random() * 0.05 + 0.01))
        const earnings = clicks * (Math.random() * 0.5 + 0.2)

        mockData.push({
          date: format(date, "MMM dd"),
          earnings: parseFloat(earnings.toFixed(2)),
          impressions,
          clicks,
        })
      }

      setEarningsData(mockData)
    } catch (error) {
      console.error("Failed to fetch earnings data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchPayoutHistory = async () => {
    try {
      // Mock payout history
      const mockPayouts: PayoutHistory[] = [
        {
          id: "1",
          amount: 125.50,
          status: "completed",
          requestedAt: new Date("2024-02-01"),
          processedAt: new Date("2024-02-03"),
          method: "PayPal",
        },
        {
          id: "2",
          amount: 89.25,
          status: "completed",
          requestedAt: new Date("2024-01-01"),
          processedAt: new Date("2024-01-03"),
          method: "Bank Transfer",
        },
        {
          id: "3",
          amount: 67.80,
          status: "processing",
          requestedAt: new Date("2024-02-28"),
          method: "PayPal",
        },
      ]
      setPayoutHistory(mockPayouts)
    } catch (error) {
      console.error("Failed to fetch payout history:", error)
    }
  }

  const totalEarnings = earningsData.reduce((sum, day) => sum + day.earnings, 0)
  const lastPayoutAmount = payoutHistory
    .filter(p => p.status === "completed")
    .sort((a, b) => b.requestedAt.getTime() - a.requestedAt.getTime())[0]?.amount || 0

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-emerald-500/10 text-emerald-500 border-none px-2 py-0.5 text-[10px] font-black uppercase tracking-widest"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>
      case "processing":
        return <Badge className="bg-brand/10 text-brand border-none px-2 py-0.5 text-[10px] font-black uppercase tracking-widest"><Clock className="w-3 h-3 mr-1" />Processing</Badge>
      case "pending":
        return <Badge className="bg-amber-500/10 text-amber-500 border-none px-2 py-0.5 text-[10px] font-black uppercase tracking-widest"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
      case "failed":
        return <Badge className="bg-red-500/10 text-red-500 border-none px-2 py-0.5 text-[10px] font-black uppercase tracking-widest"><AlertCircle className="w-3 h-3 mr-1" />Failed</Badge>
      default:
        return <Badge variant="secondary" className="border-none px-2 py-0.5 text-[10px] font-black uppercase tracking-widest">{status}</Badge>
    }
  }

  const canRequestPayout = currentBalance >= minimumPayout

  return (
    <div className="flex-1 space-y-8 p-0">
      {/* Premium Header Section */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              Revenue <span className="text-brand">& Payouts</span>
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground font-medium max-w-lg">
              Manage your liquidity and track financial yield across your inventory.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-10 px-4 text-xs font-bold rounded-xl border-border/60 hover:bg-brand/5 hover:text-brand transition-all">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    "Select Range"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 rounded-2xl border-border/40" align="end">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={(range) => {
                    if (range?.from && range?.to) {
                      setDateRange({ from: range.from, to: range.to })
                    }
                  }}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>

            <Button variant="outline" className="h-10 px-4 text-xs font-bold rounded-xl border-border/60 hover:bg-brand/5 transition-all">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Unified Stats Grid */}
        <div className="grid gap-4 md:gap-6 grid-cols-2 md:grid-cols-4">
          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3 opacity-[0.1] text-brand">
              <DollarSign className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-bold uppercase text-brand tracking-widest">Available</span>
              <span className="text-xl md:text-2xl font-bold text-foreground">{formatCurrency(currentBalance)}</span>
              <p className="text-[10px] text-brand/60 font-medium truncate">Liquid balance</p>
            </div>
          </Card>

          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <TrendingUp className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-bold uppercase text-muted-foreground tracking-widest">Period Yield</span>
              <span className="text-xl md:text-2xl font-bold text-foreground">{formatCurrency(totalEarnings)}</span>
              <p className="text-[10px] text-muted-foreground font-medium truncate">Earnings in range</p>
            </div>
          </Card>

          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <CalendarIcon className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-bold uppercase text-muted-foreground tracking-widest">Next Cycle</span>
              <span className="text-xl md:text-2xl font-bold text-foreground">{format(nextPayoutDate, "MMM dd")}</span>
              <p className="text-[10px] text-muted-foreground font-medium truncate">Scheduled payout</p>
            </div>
          </Card>

          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-2xl p-5 hover:border-brand/20 transition-all group overflow-hidden relative">
            <div className="absolute top-0 right-0 p-3 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
              <CreditCard className="h-12 w-12" />
            </div>
            <div className="flex flex-col gap-1.5 relative z-10">
              <span className="text-[10px] md:text-[11px] font-bold uppercase text-muted-foreground tracking-widest">Last Deposit</span>
              <span className="text-xl md:text-2xl font-bold text-foreground">{formatCurrency(lastPayoutAmount)}</span>
              <p className="text-[10px] text-muted-foreground font-medium truncate">Minimum required</p>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Earnings Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Earnings Trend */}
          <Card className="border-border/40 bg-background/40 backdrop-blur-md rounded-3xl overflow-hidden">
            <CardHeader className="p-6 md:p-8 pb-0">
              <div className="space-y-1">
                <CardTitle className="text-lg font-bold text-foreground">Earnings Roadmap</CardTitle>
                <CardDescription className="text-[11px] font-bold uppercase tracking-tight text-muted-foreground/80">
                  Daily earnings trajectory
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8">
              <div className="h-[300px] w-full mt-4">
                <ChartContainer config={chartConfig} className="h-full w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={earningsData}>
                      <defs>
                        <linearGradient id="colorEarn" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area
                        type="monotone"
                        dataKey="earnings"
                        stroke="var(--brand)"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorEarn)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>

          {/* Payout History Table */}
          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-3xl overflow-hidden">
            <CardHeader className="p-6 md:p-8 pb-4">
              <div className="space-y-1">
                <CardTitle className="text-lg font-black text-foreground">Transaction Registry</CardTitle>
                <p className="text-[11px] font-bold uppercase tracking-tight text-muted-foreground/60">Audit trail of historical payouts</p>
              </div>
            </CardHeader>
            <div className="px-6 md:px-8 pb-6 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/40 hover:bg-transparent">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-12">Amount</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-12">Status</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-12">Protocol</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-12">Requested</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-12">Processed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payoutHistory.map((payout) => (
                    <TableRow key={payout.id} className="border-border/40 hover:bg-brand/5 group transition-colors">
                      <TableCell className="font-bold text-xs py-4">
                        {formatCurrency(payout.amount)}
                      </TableCell>
                      <TableCell className="py-4">
                        {payout.status === 'completed' && (
                          <Badge className="bg-emerald-500/10 text-emerald-500 border-none px-2 py-0.5 text-[10px] font-black uppercase tracking-widest">
                            {payout.status}
                          </Badge>
                        )}
                        {payout.status === 'processing' && (
                          <Badge className="bg-brand/10 text-brand border-none px-2 py-0.5 text-[10px] font-black uppercase tracking-widest">
                            {payout.status}
                          </Badge>
                        )}
                        {payout.status !== 'completed' && payout.status !== 'processing' && (
                          <Badge className="bg-muted text-muted-foreground border-none px-2 py-0.5 text-[10px] font-black uppercase tracking-widest">
                            {payout.status}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-[11px] text-muted-foreground font-medium py-4">{payout.method}</TableCell>
                      <TableCell className="text-[11px] text-muted-foreground font-medium py-4">{format(payout.requestedAt, "MMM dd, yyyy")}</TableCell>
                      <TableCell className="text-[11px] text-muted-foreground font-medium py-4">
                        {payout.processedAt
                          ? format(payout.processedAt, "MMM dd, yyyy")
                          : <span className="text-[10px] text-muted-foreground/40 italic">In Queue</span>
                        }
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>

        {/* Action Sidebar */}
        <div className="space-y-6">
          <Card className="border-brand/20 bg-brand/5 backdrop-blur-sm rounded-3xl p-6 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-[0.05] group-hover:scale-110 transition-transform duration-700">
              <CreditCard className="h-32 w-32" />
            </div>

            <div className="relative z-10 space-y-6">
              <div className="space-y-1">
                <h4 className="font-bold text-lg text-foreground">Withdrawal Hub</h4>
                <p className="text-[11px] font-bold text-muted-foreground/60 uppercase tracking-tight">Manual Payout Request</p>
              </div>

              <div className="p-4 rounded-2xl bg-background/50 border border-border/40 space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Available</span>
                  <span className="text-xl font-bold text-foreground">{formatCurrency(currentBalance)}</span>
                </div>
                <div className="space-y-1.5">
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand transition-all duration-1000"
                      style={{ width: `${Math.min((currentBalance / minimumPayout) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter">
                    {canRequestPayout
                      ? "Threshold reached"
                      : `${formatCurrency(minimumPayout - currentBalance)} remaining to threshold`
                    }
                  </p>
                </div>
              </div>

              <Button size="lg" className="w-full h-14 rounded-2xl bg-brand font-black uppercase text-[10px] tracking-widest shadow-lg shadow-brand/20 hover:scale-[1.02] active:scale-[0.98] transition-all" disabled={!canRequestPayout}>
                Request Settlement
              </Button>
            </div>
          </Card>

          <Card className="border-border/40 bg-background/40 backdrop-blur-md rounded-3xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                <CheckCircle className="h-4 w-4" />
              </div>
              <h4 className="font-black text-sm text-foreground">Automatic Cycles</h4>
            </div>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="h-8 w-8 rounded-lg bg-background border border-border/40 flex items-center justify-center text-muted-foreground shrink-0">
                  <Clock className="h-4 w-4" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-[11px] font-black text-foreground">Next Auto-process</p>
                  <p className="text-[10px] text-muted-foreground font-medium">{format(nextPayoutDate, "MMMM dd, yyyy")}</p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-background/30 border border-border/20">
                <p className="text-[10px] text-muted-foreground font-medium leading-relaxed italic">
                  Systems automatically trigger settlements on the 1st and 15th of every month for balances exceeding {formatCurrency(minimumPayout)}.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
