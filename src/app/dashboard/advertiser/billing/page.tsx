"use client"

import { useEffect, useMemo, useState } from "react"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import {
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from "lucide-react"

import {
  AdvertiserMetricCard,
  AdvertiserPageHeader,
  AdvertiserStatePanel,
} from "@/components/advertiser/advertiser-page-ui"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader, Spinner } from "@/components/ui/loader"
import { WalletTransaction, PaymentOrder } from "@/lib/types"
import { cn } from "@/lib/utils"

declare global {
  interface Window {
    Razorpay: any
  }
}

type WalletStatistics = {
  totalCredits: number
  totalDebits: number
  totalSpent: number
  monthlySpending: number
  currentBalance: number
}

const quickAmounts = [500, 1000, 2500, 5000]

export default function BillingPage() {
  const { data: session } = useSession()
  const [balance, setBalance] = useState(0)
  const [transactions, setTransactions] = useState<WalletTransaction[]>([])
  const [paymentOrders, setPaymentOrders] = useState<PaymentOrder[]>([])
  const [statistics, setStatistics] = useState<WalletStatistics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAddingFunds, setIsAddingFunds] = useState(false)
  const [addAmount, setAddAmount] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    fetchWalletData()
    loadRazorpayScript()
  }, [])

  const loadRazorpayScript = () => {
    if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) return
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.async = true
    document.body.appendChild(script)
  }

  const fetchWalletData = async () => {
    try {
      setIsLoading(true)
      setError("")
      const response = await fetch("/api/advertiser/wallet")
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to load wallet data")
      setBalance(data.balance || 0)
      setTransactions(data.transactions || [])
      setPaymentOrders(data.paymentOrders || [])
      setStatistics(data.statistics || null)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load wallet data"
      setError(message)
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddFunds = async () => {
    try {
      const amount = Number.parseFloat(addAmount)
      if (Number.isNaN(amount) || amount < 100) {
        toast.error("Enter at least Rs. 100 to add funds")
        return
      }
      if (amount > 100000) {
        toast.error("Maximum top-up amount is Rs. 1,00,000")
        return
      }

      setIsAddingFunds(true)
      const orderResponse = await fetch("/api/advertiser/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, currency: "INR" }),
      })
      const orderData = await orderResponse.json()
      if (!orderResponse.ok) throw new Error(orderData.message || "Failed to create payment order")

      const razorpay = new window.Razorpay({
        key: orderData.order.key,
        amount: orderData.razorpayOrder.amount,
        currency: orderData.razorpayOrder.currency,
        name: "AdNet Exchange",
        description: "Advertiser wallet top-up",
        order_id: orderData.razorpayOrder.id,
        handler: async (response: any) => {
          await verifyPayment(response, orderData.order.id)
        },
        prefill: { email: session?.user?.email, name: session?.user?.name },
        theme: { color: "#1C7A45" },
        modal: {
          ondismiss: () => {
            setIsAddingFunds(false)
            toast.error("Payment cancelled")
          },
        },
      })

      razorpay.open()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to initiate payment"
      toast.error(message)
      setIsAddingFunds(false)
    }
  }

  const verifyPayment = async (razorpayResponse: any, orderId: string) => {
    try {
      const verifyResponse = await fetch("/api/advertiser/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: razorpayResponse.razorpay_order_id,
          razorpay_payment_id: razorpayResponse.razorpay_payment_id,
          razorpay_signature: razorpayResponse.razorpay_signature,
          orderId,
        }),
      })
      const verifyData = await verifyResponse.json()
      if (!verifyResponse.ok) throw new Error(verifyData.message || "Payment verification failed")
      toast.success(`${formatCurrency(verifyData.amountAdded)} added to your wallet`)
      setAddAmount("")
      await fetchWalletData()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Payment verification failed")
    } finally {
      setIsAddingFunds(false)
    }
  }

  const metrics = useMemo(() => {
    const totalCredits = statistics?.totalCredits ?? transactions.filter((tx) => tx.type === "CREDIT").reduce((sum, tx) => sum + tx.amount, 0)
    const totalDebits = statistics?.totalDebits ?? transactions.filter((tx) => tx.type === "DEBIT").reduce((sum, tx) => sum + tx.amount, 0)
    const monthlySpend = statistics?.monthlySpending ?? 0

    return [
      { label: "Available balance", value: formatCurrency(balance), helper: "Capital ready for routing", icon: Wallet },
      { label: "Funds added", value: formatCurrency(totalCredits), helper: "Lifetime wallet credits", icon: ArrowUpRight },
      { label: "Spend routed", value: formatCurrency(totalDebits), helper: "Debits cleared through campaigns", icon: ArrowDownRight },
      { label: "This month", value: formatCurrency(monthlySpend), helper: "Current month delivery spend", icon: Clock },
    ]
  }, [balance, statistics, transactions])

  if (isLoading) return <Loader label="Loading billing" fullscreen />

  if (error) {
    return (
      <AdvertiserStatePanel
        title="Billing flow interrupted"
        description={error}
        action={
          <Button onClick={fetchWalletData} className="h-10 rounded-full px-5 text-sm font-semibold">
            Retry
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-8">
      <AdvertiserPageHeader
        eyebrow="Advertiser · Billing"
        title="Billing"
        description="Manage wallet liquidity, gateway orders, and ledger movement for campaign delivery."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={fetchWalletData}
            className="h-9 rounded-full border-border px-4 text-sm font-medium"
          >
            <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map((metric) => (
          <AdvertiserMetricCard key={metric.label} {...metric} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Funding */}
        <section className="rounded-2xl border border-border bg-surface p-6 md:p-8 lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <span className="eyebrow">Wallet funding</span>
              <h2 className="mt-2 font-display text-xl font-medium text-primary-text">Add campaign capital</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-secondary-text">
                Funds are added through Razorpay and become available for delivery after payment verification.
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-[11px] font-medium text-brand">
              <ShieldCheck className="size-3.5" />
              Gateway ready
            </span>
          </div>

          <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount" className="text-sm font-medium text-primary-text">Top-up amount</Label>
                <Input
                  id="amount"
                  type="number"
                  min="100"
                  max="100000"
                  placeholder="Enter amount in INR"
                  value={addAmount}
                  onChange={(event) => setAddAmount(event.target.value)}
                  className="h-12 rounded-xl border-border bg-background px-4"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {quickAmounts.map((amount) => (
                  <Button
                    key={amount}
                    type="button"
                    variant={addAmount === String(amount) ? "default" : "outline"}
                    className={cn(
                      "h-10 rounded-full px-4 text-sm font-medium",
                      addAmount !== String(amount) && "border-border"
                    )}
                    onClick={() => setAddAmount(String(amount))}
                  >
                    {formatCurrency(amount)}
                  </Button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface-secondary/40 p-4">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl border border-border bg-background text-brand">
                  <CreditCard className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-primary-text">Razorpay checkout</p>
                  <p className="text-xs text-muted-text">Min Rs. 100 · Max Rs. 1,00,000</p>
                </div>
              </div>
              <Button
                onClick={handleAddFunds}
                disabled={isAddingFunds || !addAmount}
                className="mt-5 h-12 w-full rounded-full text-sm font-semibold"
              >
                {isAddingFunds ? <Spinner size="sm" /> : null}
                {isAddingFunds ? "Opening gateway" : "Add funds"}
              </Button>
            </div>
          </div>
        </section>

        {/* Liquidity */}
        <section className="rounded-2xl border border-border bg-surface p-6">
          <span className="eyebrow">Liquidity</span>
          <p className="mt-3 font-display text-4xl font-semibold tracking-tight text-primary-text">
            {formatCurrency(balance)}
          </p>
          <p className="mt-1 text-sm text-secondary-text">Available wallet balance</p>
          <p className="mt-5 text-sm leading-6 text-secondary-text">
            Campaign creation still follows operations approval and per-campaign budget checks.
          </p>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <LedgerCard transactions={transactions} />
        <PaymentOrdersCard paymentOrders={paymentOrders} />
      </div>
    </div>
  )
}

function LedgerCard({ transactions }: { transactions: WalletTransaction[] }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface">
      <SectionHeader title="Transaction ledger" description="Credits and campaign debits over time" />
      {transactions.length ? (
        <ul>
          {transactions.slice(0, 10).map((transaction, idx, arr) => (
            <li
              key={transaction.id}
              className={cn(
                "flex items-center justify-between gap-4 px-6 py-4",
                idx !== arr.length - 1 && "border-b border-border"
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-lg border",
                    transaction.type === "CREDIT"
                      ? "border-brand/30 bg-brand/10 text-brand"
                      : "border-warning/30 bg-warning/10 text-warning"
                  )}
                >
                  {transaction.type === "CREDIT" ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-primary-text">{transaction.description}</p>
                  <p className="mt-0.5 text-xs text-muted-text">{formatDate(transaction.createdAt)}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={cn("text-sm font-semibold", transaction.type === "CREDIT" ? "text-brand" : "text-warning")}>
                  {transaction.type === "CREDIT" ? "+" : "-"}{formatCurrency(transaction.amount)}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-text">Bal {formatCurrency(transaction.balanceAfter)}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <AdvertiserStatePanel
          title="No ledger movement yet"
          description="Credits and delivery debits will appear here after wallet activity begins."
          embedded
        />
      )}
    </section>
  )
}

function PaymentOrdersCard({ paymentOrders }: { paymentOrders: PaymentOrder[] }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface">
      <SectionHeader title="Payment records" description="Recent gateway orders and verification state" />
      {paymentOrders.length ? (
        <ul>
          {paymentOrders.slice(0, 10).map((order, idx, arr) => (
            <li
              key={order.id}
              className={cn(
                "flex items-center justify-between gap-4 px-6 py-4",
                idx !== arr.length - 1 && "border-b border-border"
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-background text-muted-text">
                  <CreditCard className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-primary-text">
                    Order {order.razorpayOrderId.slice(-10)}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-text">{formatDate(order.createdAt)}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-primary-text">{formatCurrency(order.amount)}</p>
                <OrderStatusBadge status={order.status} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <AdvertiserStatePanel
          title="No payment records"
          description="Gateway orders will appear here after your first wallet top-up."
          embedded
        />
      )}
    </section>
  )
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <header className="border-b border-border px-6 py-5">
      <h2 className="font-display text-lg font-medium text-primary-text">{title}</h2>
      <p className="mt-0.5 text-xs text-muted-text">{description}</p>
    </header>
  )
}

function OrderStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PAID: "border-brand/30 bg-brand/10 text-brand",
    SUCCESS: "border-brand/30 bg-brand/10 text-brand",
    FAILED: "border-danger/30 bg-danger/10 text-danger",
    CANCELLED: "border-danger/30 bg-danger/10 text-danger",
    CREATED: "border-warning/30 bg-warning/10 text-warning",
  }
  return (
    <span
      className={cn(
        "mt-1 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
        styles[status] || "border-border bg-surface-secondary text-muted-text"
      )}
    >
      {status.toLowerCase()}
    </span>
  )
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0)
}

function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}
