"use client"

import { useEffect, useMemo, useState } from "react"
import { useSession } from "next-auth/react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconBuildingBank,
  IconClock,
  IconCreditCard,
  IconRefresh,
  IconShieldCheck,
  IconWallet,
} from "@tabler/icons-react"

import {
  AdvertiserMetricCard,
  AdvertiserPageHeader,
  AdvertiserStatePanel,
  pageTransition,
} from "@/components/advertiser/advertiser-page-ui"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
        theme: { color: "#2E6BFF" },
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
    const totalCredits = statistics?.totalCredits ?? transactions.filter(tx => tx.type === "CREDIT").reduce((sum, tx) => sum + tx.amount, 0)
    const totalDebits = statistics?.totalDebits ?? transactions.filter(tx => tx.type === "DEBIT").reduce((sum, tx) => sum + tx.amount, 0)
    const monthlySpend = statistics?.monthlySpending ?? 0

    return [
      { label: "Available Balance", value: formatCurrency(balance), helper: "Capital ready for campaign routing", icon: IconWallet },
      { label: "Funds Added", value: formatCurrency(totalCredits), helper: "Lifetime wallet credits", icon: IconArrowUpRight },
      { label: "Spend Routed", value: formatCurrency(totalDebits), helper: "Wallet debits cleared through campaigns", icon: IconArrowDownRight },
      { label: "This Month", value: formatCurrency(monthlySpend), helper: "Current month delivery spend", icon: IconClock },
    ]
  }, [balance, statistics, transactions])

  if (isLoading) return <BillingSkeleton />

  if (error) {
    return (
      <AdvertiserStatePanel
        title="Billing flow interrupted"
        description={error}
        action={<Button onClick={fetchWalletData}>Retry</Button>}
      />
    )
  }

  return (
    <div className="space-y-6">
      <AdvertiserPageHeader
        eyebrow="Advertiser Billing"
        title="Billing"
        description="Manage wallet liquidity, gateway orders, and ledger movement for campaign delivery."
        actions={
          <Button variant="outline" className="h-11 rounded-md border-border" onClick={fetchWalletData} disabled={isLoading}>
            <IconRefresh className={cn("size-4", isLoading && "animate-spin")} stroke={1.75} />
            Refresh
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => (
          <AdvertiserMetricCard key={metric.label} {...metric} delay={index * 0.04} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Wallet funding</p>
              <h2 className="mt-2 text-xl font-semibold text-primary-text">Add campaign capital</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Funds are added through Razorpay and become available for delivery after payment verification.
              </p>
            </div>
            <Badge variant="outline" className="w-fit rounded-md border-success/30 bg-success/10 text-success">
              <IconShieldCheck className="mr-1 size-3" stroke={1.75} />
              Gateway ready
            </Badge>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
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
                  className="h-11 rounded-md border-border bg-surface-secondary"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {quickAmounts.map((amount) => (
                  <Button
                    key={amount}
                    type="button"
                    variant={addAmount === String(amount) ? "default" : "outline"}
                    className="h-10 rounded-md"
                    onClick={() => setAddAmount(String(amount))}
                  >
                    {formatCurrency(amount)}
                  </Button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-surface-secondary p-4">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-md border border-border bg-surface">
                  <IconCreditCard className="size-5 text-brand" stroke={1.75} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-primary-text">Razorpay checkout</p>
                  <p className="text-xs text-muted-foreground">Min Rs. 100, max Rs. 1,00,000</p>
                </div>
              </div>
              <Button
                onClick={handleAddFunds}
                disabled={isAddingFunds || !addAmount}
                className="mt-5 h-11 w-full rounded-md bg-brand text-primary-foreground hover:bg-brand-hover"
              >
                {isAddingFunds ? <IconRefresh className="size-4 animate-spin" stroke={1.75} /> : <IconBuildingBank className="size-4" stroke={1.75} />}
                {isAddingFunds ? "Opening gateway" : "Add funds"}
              </Button>
            </div>
          </div>
        </Card>

        <Card className="rounded-xl border-border bg-surface p-6 shadow-none">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Liquidity status</p>
          <h2 className="mt-2 text-lg font-semibold text-primary-text">Ready for delivery</h2>
          <div className="mt-6 rounded-lg border border-border bg-surface-secondary p-5">
            <p className="text-4xl font-semibold tracking-tight text-primary-text">{formatCurrency(balance)}</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Available wallet balance. Campaign creation still follows approval and budget checks.
            </p>
          </div>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <LedgerCard transactions={transactions} />
        <PaymentOrdersCard paymentOrders={paymentOrders} />
      </section>
    </div>
  )
}

function LedgerCard({ transactions }: { transactions: WalletTransaction[] }) {
  return (
    <Card className="overflow-hidden rounded-xl border-border bg-surface py-0 shadow-none">
      <SectionHeader title="Transaction ledger" description="Wallet state changes across credits and campaign debits." />
      {transactions.length ? (
        <div className="divide-y divide-border">
          {transactions.slice(0, 10).map((transaction, index) => (
            <motion.div
              key={transaction.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...pageTransition, delay: index * 0.03 }}
              className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_160px] md:items-center"
            >
              <div className="flex min-w-0 gap-4">
                <div className={cn("grid size-10 shrink-0 place-items-center rounded-md border", transaction.type === "CREDIT" ? "border-success/30 bg-success/10" : "border-warning/30 bg-warning/10")}>
                  {transaction.type === "CREDIT" ? (
                    <IconArrowUpRight className="size-5 text-success" stroke={1.75} />
                  ) : (
                    <IconArrowDownRight className="size-5 text-warning" stroke={1.75} />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-primary-text">{transaction.description}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(transaction.createdAt)}</p>
                </div>
              </div>
              <div className="text-left md:text-right">
                <p className={cn("text-sm font-semibold", transaction.type === "CREDIT" ? "text-success" : "text-warning")}>
                  {transaction.type === "CREDIT" ? "+" : "-"}{formatCurrency(transaction.amount)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Balance {formatCurrency(transaction.balanceAfter)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <AdvertiserStatePanel
          icon={IconWallet}
          title="No ledger movement yet"
          description="Credits and delivery debits will appear here after wallet activity begins."
          embedded
        />
      )}
    </Card>
  )
}

function PaymentOrdersCard({ paymentOrders }: { paymentOrders: PaymentOrder[] }) {
  return (
    <Card className="overflow-hidden rounded-xl border-border bg-surface py-0 shadow-none">
      <SectionHeader title="Payment records" description="Recent gateway orders and verification state." />
      {paymentOrders.length ? (
        <div className="divide-y divide-border">
          {paymentOrders.slice(0, 10).map((order, index) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...pageTransition, delay: index * 0.03 }}
              className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_150px] md:items-center"
            >
              <div className="flex min-w-0 gap-4">
                <div className="grid size-10 shrink-0 place-items-center rounded-md border border-border bg-surface-secondary">
                  <IconCreditCard className="size-5 text-brand" stroke={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-primary-text">Order {order.razorpayOrderId.slice(-10)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                </div>
              </div>
              <div className="text-left md:text-right">
                <p className="text-sm font-semibold text-primary-text">{formatCurrency(order.amount)}</p>
                <StatusBadge status={order.status} />
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <AdvertiserStatePanel
          icon={IconCreditCard}
          title="No payment records"
          description="Gateway orders will appear here after your first wallet top-up."
          embedded
        />
      )}
    </Card>
  )
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="border-b border-border p-5">
      <h2 className="text-xl font-semibold text-primary-text">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PAID: "border-success/30 bg-success/10 text-success",
    SUCCESS: "border-success/30 bg-success/10 text-success",
    FAILED: "border-danger/30 bg-danger/10 text-danger",
    CANCELLED: "border-danger/30 bg-danger/10 text-danger",
    CREATED: "border-warning/30 bg-warning/10 text-warning",
  }

  return (
    <Badge variant="outline" className={cn("mt-1 rounded-md", styles[status] || "border-border bg-surface-secondary text-muted-foreground")}>
      {status.toLowerCase()}
    </Badge>
  )
}

function BillingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-28 animate-pulse rounded-xl bg-surface-secondary" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-lg bg-surface-secondary" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-xl bg-surface-secondary" />
    </div>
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
