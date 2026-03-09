"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight, Play, TrendingUp, Users, Globe } from "lucide-react"
import { motion } from "framer-motion"
import Link from "next/link"

const stats = [
  { icon: Users, value: "10K+", label: "Active Publishers" },
  { icon: Globe, value: "50M+", label: "Daily Impressions" },
  { icon: TrendingUp, value: "98%", label: "Uptime SLA" },
]

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background pt-16">

      {/* Layered background */}
      <div className="absolute inset-0 dot-background opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/60 to-background" />

      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] rounded-full animate-glow-pulse pointer-events-none"
        style={{
          background: "radial-gradient(ellipse, rgba(99,102,241,0.10) 0%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <div className="max-w-4xl mx-auto text-center">

          {/* Badge chip */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex justify-center mb-8"
          >
            <span className="section-label">
              ✦&nbsp; Intelligent Ad Network Platform
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
            className="text-5xl sm:text-6xl lg:text-7xl xl:text-[80px] font-bold tracking-tight leading-[1.08] text-foreground mb-6"
            style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
          >
            Connect advertisers and publishers{" "}
            <span className="gradient-text">intelligently.</span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22, ease: "easeOut" }}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Stop configuring, start growing. Our platform seamlessly serves, optimizes, and scales
            the best ad experiences with real-time intelligence.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.34, ease: "easeOut" }}
            className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-14"
          >
            <Link href="/auth/signup">
              <Button
                size="lg"
                className="h-12 px-8 text-[15px] font-semibold rounded-full shadow-md"
              >
                Start for Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Button
              variant="outline"
              size="lg"
              className="h-12 px-8 text-[15px] font-medium rounded-full bg-transparent border-border/70"
            >
              <Play className="w-4 h-4 mr-2 fill-current" />
              Watch Demo
            </Button>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.48, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12"
          >
            {stats.map((stat, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div className="icon-brand flex h-8 w-8 items-center justify-center rounded-lg">
                  <stat.icon className="h-4 w-4" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-foreground leading-none">{stat.value}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
                </div>
              </div>
            ))}
          </motion.div>

          {/* Dashboard preview card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.6, ease: "easeOut" }}
            className="mt-20 relative mx-auto max-w-3xl"
          >
            {/* Glow behind card */}
            <div
              className="absolute -inset-4 rounded-3xl opacity-25 blur-2xl"
              style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.5) 0%, rgba(129,140,248,0.25) 100%)" }}
            />
            {/* Card */}
            <div className="relative rounded-2xl border border-border/60 bg-card/70 backdrop-blur-sm shadow-2xl overflow-hidden">
              {/* Fake window chrome */}
              <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border/50 bg-muted/40">
                <div className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                <div className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
                <div className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
                <div className="ml-4 flex-1 h-5 rounded-md bg-muted/60 max-w-48" />
              </div>
              {/* Dashboard mockup body */}
              <div className="p-5 grid grid-cols-3 gap-3">
                {/* Stat boxes */}
                {[
                  { label: "Revenue", value: "$84,290", change: "+12.4%" },
                  { label: "Impressions", value: "4.2M", change: "+8.1%" },
                  { label: "CTR", value: "3.78%", change: "+0.6%" },
                ].map((s, i) => (
                  <div key={i} className="rounded-xl p-4 bg-muted/50 border border-border/40">
                    <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
                    <div className="text-lg font-bold text-foreground">{s.value}</div>
                    <div className="text-xs text-green-500 font-medium mt-0.5">{s.change}</div>
                  </div>
                ))}
                {/* Chart placeholder */}
                <div className="col-span-3 rounded-xl p-4 bg-muted/40 border border-border/40 h-28 flex items-end gap-1.5 overflow-hidden">
                  {[40, 60, 35, 80, 55, 90, 70, 85, 65, 95, 75, 88].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-sm"
                      style={{
                        height: `${h}%`,
                        background: `rgba(99, 102, 241, ${0.35 + i * 0.05})`,
                      }}
                    />
                  ))}
                </div>
                {/* Table rows */}
                <div className="col-span-3 rounded-xl border border-border/40 overflow-hidden">
                  {["Campaign Alpha", "Campaign Beta", "Campaign Gamma"].map((name, i) => (
                    <div key={i} className={`flex items-center justify-between px-4 py-2.5 text-xs ${i < 2 ? "border-b border-border/30" : ""}`}>
                      <span className="font-medium text-foreground">{name}</span>
                      <span className="text-muted-foreground">{["Active", "Active", "Paused"][i]}</span>
                      <span className="font-semibold text-foreground">${[4200, 3100, 1850][i].toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
