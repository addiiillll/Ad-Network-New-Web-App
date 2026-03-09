"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Zap, ArrowLeft, Eye, EyeOff, CheckCircle } from "lucide-react"
import { toast } from "sonner"

const perks = [
  "Access to 10K+ premium publishers",
  "Real-time campaign optimization",
  "Transparent, detailed reporting",
]

export default function SignInPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError("Invalid email or password")
        toast.error("Invalid email or password")
      } else {
        toast.success("Signed in successfully!")
        router.push("/dashboard")
      }
    } catch (error) {
      setError("An error occurred. Please try again.")
      toast.error("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-background overflow-hidden font-sans">
      {/* ── Left brand panel ──────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[42%] xl:w-[40%] relative overflow-hidden flex-col justify-between p-14 bg-brand group">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[80%] h-[80%] bg-white/10 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-black/20 rounded-full blur-[100px] animate-pulse delay-1000" />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 shadow-xl">
            <Zap className="h-6 w-6 text-white fill-white" />
          </div>
          <span className="text-xl font-black text-white tracking-tighter">AD-NETWORK</span>
        </div>

        <motion.div className="relative z-10 space-y-8"
          initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}>
          <div className="space-y-4">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Premium Ecosystem</span>
            </div>
            <h2 className="text-5xl xl:text-6xl font-black text-white leading-[1] tracking-tight">
              Scale your<br />revenue <span className="opacity-50">faster.</span>
            </h2>
          </div>

          <p className="text-white/70 text-lg font-medium leading-relaxed max-w-sm">
            Welcome back to the most advanced programmatic network designed for high-performance inventory.
          </p>

          <div className="grid gap-4 py-8">
            {perks.map((perk, i) => (
              <motion.div key={i} className="flex items-center gap-4 group/item"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}>
                <div className="h-6 w-6 rounded-full bg-white/10 flex items-center justify-center group-hover/item:bg-white/20 transition-colors">
                  <CheckCircle className="h-3.5 w-3.5 text-white" />
                </div>
                <span className="text-white/80 text-sm font-bold tracking-tight">{perk}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="relative z-10 grid grid-cols-3 gap-8 pt-8 border-t border-white/10">
          {[{ v: "50M+", l: "Daily Impressions" }, { v: "98%", l: "Uptime" }, { v: "$0", l: "Setup Fee" }].map((s, i) => (
            <div key={i} className="space-y-1">
              <div className="text-2xl font-black text-white tracking-tighter">{s.v}</div>
              <div className="text-white/40 text-[9px] font-black uppercase tracking-widest">{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel ───────────────────────────────────────────── */}
      <div className="flex-1 relative flex items-center justify-center overflow-y-auto no-scrollbar py-20 px-6">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand/5 rounded-full blur-[100px] -mr-48 -mt-48" />

        <div className="absolute top-10 left-10 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-brand flex items-center justify-center shadow-lg shadow-brand/20">
              <Zap className="h-4 w-4 text-white fill-white" />
            </div>
            <span className="font-black text-lg tracking-tighter text-foreground">AD-NETWORK</span>
          </div>
        </div>

        {/* Back Link */}
        <div className="absolute top-10 right-10 z-20">
          <Link href="/" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-brand transition-all group">
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
            Back to home
          </Link>
        </div>

        <motion.div
          className="relative z-10 w-full max-w-[480px]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-10 space-y-2">
            <h1 className="text-4xl font-black tracking-tight text-foreground leading-tight">
              Welcome <span className="text-brand">back.</span>
            </h1>
            <p className="text-muted-foreground font-medium">
              Enter your credentials to access your dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-500 rounded-2xl border-none">
                <AlertDescription className="text-xs font-bold uppercase tracking-widest">{error}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Email address</Label>
                <Input
                  id="email" type="email" placeholder="you@company.com"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  required disabled={isLoading}
                  className="h-14 rounded-2xl bg-muted/30 border-border/40 px-5 font-bold focus:ring-brand/30 transition-all"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Password</Label>
                  <Link href="#" className="text-[10px] font-bold text-brand hover:underline">Forgot password?</Link>
                </div>
                <div className="relative group">
                  <Input
                    id="password" type={showPassword ? "text" : "password"} placeholder="••••••••"
                    value={password} onChange={(e) => setPassword(e.target.value)}
                    required disabled={isLoading}
                    className="h-14 rounded-2xl bg-muted/30 border-border/40 px-5 pr-14 font-bold focus:ring-brand/30 transition-all"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-xl text-muted-foreground hover:text-foreground transition-all">
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <Button type="submit" disabled={isLoading}
                className="w-full h-14 rounded-2xl bg-brand text-white font-black uppercase text-xs tracking-widest shadow-xl shadow-brand/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                {isLoading ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Signing in</> : "Sign In"}
              </Button>
            </div>
          </form>

          <div className="mt-10 space-y-4">
            <p className="text-center text-xs font-bold text-muted-foreground/60">
              Don't have an account?{" "}
              <Link href="/auth/signup" className="text-brand hover:underline font-black ml-1">
                Create one now
              </Link>
            </p>
            <div className="pt-4 border-t border-border/10 text-center">
              <Link href="/auth/admin" className="text-[10px] font-bold text-muted-foreground/40 hover:text-brand transition-colors uppercase tracking-widest">
                Admin Gateway
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
