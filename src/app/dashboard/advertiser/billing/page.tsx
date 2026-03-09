"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Wallet,
  CreditCard,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  TrendingUp,
  ShieldCheck,
  History,
  IndianRupee
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { WalletTransaction, PaymentOrder } from "@/lib/types"

declare global {
  interface Window {
    Razorpay: any
  }
}

export default function BillingPage() {
  const { data: session } = useSession()
  const [balance, setBalance] = useState(0)
  const [transactions, setTransactions] = useState<WalletTransaction[]>([])
  const [paymentOrders, setPaymentOrders] = useState<PaymentOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddingFunds, setIsAddingFunds] = useState(false)
  const [addAmount, setAddAmount] = useState("")

  useEffect(() => {
    fetchWalletData()
    loadRazorpayScript()
  }, [])

  const loadRazorpayScript = () => {
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.async = true
    document.body.appendChild(script)
  }

  const fetchWalletData = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/advertiser/wallet")
      if (!response.ok) throw new Error("Failed to fetch wallet data")
      const data = await response.json()
      setBalance(data.balance || 0)
      setTransactions(data.transactions || [])
      setPaymentOrders(data.paymentOrders || [])
    } catch (error) {
      console.error("Failed to fetch wallet data:", error)
      toast.error("Failed to load wallet data")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddFunds = async () => {
    try {
      const amount = parseFloat(addAmount)
      if (isNaN(amount) || amount < 100) {
        toast.error("Please enter a valid amount (minimum ₹100)")
        return
      }
      if (amount > 100000) {
        toast.error("Maximum amount allowed is ₹1,00,000")
        return
      }
      setIsAddingFunds(true)
      const orderResponse = await fetch("/api/advertiser/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, currency: "INR" }),
      })
      if (!orderResponse.ok) {
        const errorData = await orderResponse.json()
        throw new Error(errorData.message || "Failed to create payment order")
      }
      const orderData = await orderResponse.json()
      const options = {
        key: orderData.order.key,
        amount: orderData.razorpayOrder.amount,
        currency: orderData.razorpayOrder.currency,
        name: "Ad Network",
        description: "Wallet Top-up",
        order_id: orderData.razorpayOrder.id,
        handler: async (response: any) => {
          await verifyPayment(response, orderData.order.id)
        },
        prefill: { email: session?.user?.email, name: session?.user?.name },
        theme: { color: "#3B82F6" },
        modal: {
          ondismiss: () => {
            setIsAddingFunds(false)
            toast.error("Payment cancelled")
          },
        },
      }
      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (error) {
      console.error("Payment initiation error:", error)
      toast.error(error instanceof Error ? error.message : "Failed to initiate payment")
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
      if (!verifyResponse.ok) {
        const errorData = await verifyResponse.json()
        throw new Error(errorData.message || "Payment verification failed")
      }
      const verifyData = await verifyResponse.json()
      toast.success(`Payment successful! ₹${verifyData.amountAdded} added to your wallet`)
      setAddAmount("")
      await fetchWalletData()
    } catch (error) {
      console.error("Payment verification error:", error)
      toast.error(error instanceof Error ? error.message : "Payment verification failed")
    } finally {
      setIsAddingFunds(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount)
  }

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="relative">
          <RefreshCw className="h-10 w-10 text-brand animate-spin" />
          <div className="absolute inset-0 blur-xl bg-brand/20 rounded-full animate-pulse" />
        </div>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground/60">Securing Ledger...</p>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-8 p-0">
      {/* ── Header Section ────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Treasury</h1>
              <div className="h-5 w-px bg-border/60 hidden sm:block" />
              <p className="text-xs font-bold text-brand uppercase tracking-[0.2em] hidden sm:block">Billing & Wallet</p>
            </div>
            <p className="text-muted-foreground text-xs md:text-sm font-medium">
              Real-time monitoring and allocation of advertising capital.
            </p>
          </div>

          <Button
            onClick={() => fetchWalletData()}
            variant="outline"
            size="lg"
            className="h-11 px-6 rounded-2xl bg-background/50 border-border/40 font-bold uppercase text-[10px] tracking-widest hover:border-brand/30 transition-all flex items-center gap-2"
          >
            <RefreshCw className="h-3.5 w-3.5 text-brand" />
            Synchronize
          </Button>
        </div>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* ── Balance Card ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1"
        >
          <Card className="h-full relative overflow-hidden border-border/40 bg-card/40 backdrop-blur-md rounded-3xl p-8 shadow-xl border-none">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Wallet className="h-32 w-32 text-brand" />
            </div>

            <div className="relative space-y-8 h-full flex flex-col justify-between">
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">Available Capital</p>
                <h2 className="text-4xl md:text-5xl font-black text-brand tracking-tighter">
                  {formatCurrency(balance)}
                </h2>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-brand/5 border border-brand/10">
                  <ShieldCheck className="h-5 w-5 text-brand" />
                  <div>
                    <p className="text-[10px] font-bold uppercase text-brand">Secure Custody</p>
                    <p className="text-xs font-medium text-muted-foreground">Funds are protected by multi-node verification.</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                  <div>
                    <p className="text-[10px] font-bold uppercase text-emerald-500">Active Yield</p>
                    <p className="text-xs font-medium text-muted-foreground">Budget allocated to 12 active campaigns.</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* ── Add Funds Card ───────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card className="h-full border-border/40 bg-card/40 backdrop-blur-md rounded-3xl p-8 shadow-xl border-none">
            <div className="flex items-center justify-between mb-8">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-foreground">Capital Injection</h3>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest leading-relaxed">Deposit funds via secure gateway protocols.</p>
              </div>
              <Plus className="h-5 w-5 text-brand/40" />
            </div>

            <div className="grid md:grid-cols-2 gap-8 items-start">
              <div className="space-y-6 px-1">
                <div className="space-y-3">
                  <Label htmlFor="amount" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80 pl-1">Injection Amount (INR)</Label>
                  <div className="relative">
                    <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.00"
                      value={addAmount}
                      onChange={(e) => setAddAmount(e.target.value)}
                      className="h-14 pl-11 rounded-2xl bg-background/50 border-border/40 text-lg font-bold"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[500, 1000, 2000, 5000].map((amt) => (
                    <button
                      key={amt}
                      onClick={() => setAddAmount(amt.toString())}
                      className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${addAmount === amt.toString()
                        ? "bg-brand text-white shadow-lg shadow-brand/20"
                        : "bg-muted/30 text-muted-foreground hover:bg-muted/50 border border-border/10"
                        }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="p-6 rounded-3xl bg-background/40 border border-border/40 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-bold text-foreground uppercase tracking-wider">Gateway: Razorpay</p>
                  </div>
                  <p className="text-[10px] font-medium text-muted-foreground leading-relaxed">
                    Min: ₹100 • Max: ₹1,00,000 <br />
                    Encrypted 256-bit TLS connection active.
                  </p>
                  <Button
                    onClick={handleAddFunds}
                    disabled={isAddingFunds || !addAmount}
                    className="w-full h-14 rounded-2xl bg-brand hover:bg-brand/90 text-white font-bold uppercase text-[10px] tracking-widest shadow-xl shadow-brand/20 transition-all border-none"
                  >
                    {isAddingFunds ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <>Initialize Transfer</>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* ── Histories ────────────────────────────────────────────── */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Ledger */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="h-full border-border/40 bg-card/40 backdrop-blur-md rounded-3xl p-6 shadow-xl border-none">
            <div className="flex items-center justify-between mb-8 px-2">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-foreground">Transaction Ledger</h3>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Real-time wallet state changes.</p>
              </div>
              <History className="h-4 w-4 text-brand/40" />
            </div>

            <div className="space-y-1">
              {transactions.length === 0 ? (
                <div className="py-20 text-center space-y-3">
                  <div className="flex justify-center"><History className="h-8 w-8 text-muted-foreground/20" /></div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Ledger Empty</p>
                </div>
              ) : (
                transactions.slice(0, 10).map((tx, i) => (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + (i * 0.05) }}
                    className="group flex items-center justify-between p-4 rounded-2xl hover:bg-muted/30 transition-all border-none"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`h-10 w-10 rounded-2xl flex items-center justify-center ${tx.type === "CREDIT" ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                        }`}>
                        {tx.type === "CREDIT" ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-foreground uppercase tracking-tight">{tx.description}</p>
                        <p className="text-[10px] font-medium text-muted-foreground uppercase">{formatDate(tx.createdAt)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-black ${tx.type === "CREDIT" ? "text-emerald-500" : "text-rose-500"
                        }`}>
                        {tx.type === "CREDIT" ? "+" : "-"}{formatCurrency(tx.amount)}
                      </p>
                      <p className="text-[9px] font-medium text-muted-foreground/60 uppercase">Bal: {formatCurrency(tx.balanceAfter)}</p>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </Card>
        </motion.div>

        {/* History */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="h-full border-border/40 bg-card/40 backdrop-blur-md rounded-3xl p-6 shadow-xl border-none">
            <div className="flex items-center justify-between mb-8 px-2">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-foreground">Payment Records</h3>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Historical order synchronization data.</p>
              </div>
              <ShieldCheck className="h-4 w-4 text-brand/40" />
            </div>

            <div className="space-y-1">
              {paymentOrders.length === 0 ? (
                <div className="py-20 text-center space-y-3">
                  <div className="flex justify-center"><RefreshCw className="h-8 w-8 text-muted-foreground/20" /></div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">No Records Found</p>
                </div>
              ) : (
                paymentOrders.slice(0, 10).map((order, i) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + (i * 0.05) }}
                    className="group flex items-center justify-between p-4 rounded-2xl hover:bg-muted/30 transition-all border-none"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-2xl bg-muted/40 flex items-center justify-center text-muted-foreground group-hover:text-brand transition-colors">
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-foreground uppercase tracking-tight">Order #{order.razorpayOrderId.slice(-8)}</p>
                        <p className="text-[10px] font-medium text-muted-foreground uppercase">{formatDate(order.createdAt)}</p>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="text-sm font-black text-foreground">{formatCurrency(order.amount)}</p>
                      <div className={`inline-flex px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${["PAID", "SUCCESS"].includes(order.status)
                        ? "bg-emerald-500/10 text-emerald-500"
                        : ["FAILED", "CANCELLED"].includes(order.status)
                          ? "bg-rose-500/10 text-rose-500"
                          : "bg-amber-500/10 text-amber-500"
                        }`}>
                        {order.status}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
