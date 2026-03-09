"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import { TrendingUp, Users, Globe, ArrowRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

const stats = [
  { icon: Users, value: "10K+", label: "Active Publishers", desc: "Growing network of quality publishers worldwide" },
  { icon: Globe, value: "50M+", label: "Daily Impressions", desc: "Ads served every day across all channels" },
  { icon: TrendingUp, value: "98%", label: "Uptime SLA", desc: "Enterprise-grade reliability you can count on" },
]

export function AboutUs() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const bgY = useTransform(scrollYProgress, [0, 1], [80, -80])

  return (
    <section
      id="about-us"
      ref={ref}
      className="relative py-28 lg:py-36 overflow-hidden bg-muted/30"
    >
      {/* Subtle background */}
      <motion.div style={{ y: bgY }} className="absolute inset-0 dot-background opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-muted/20 to-transparent" />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 xl:gap-24 items-center">

          {/* Left: text */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            viewport={{ once: true, margin: "-80px" }}
          >
            <span className="section-label mb-6 inline-flex">About Us</span>

            <h2
              className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.1] text-foreground mb-6"
              style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
            >
              Built for the future of{" "}
              <span className="gradient-text">digital advertising.</span>
            </h2>

            <p className="text-lg text-muted-foreground leading-relaxed mb-10 max-w-xl">
              We're revolutionizing how advertisers and publishers connect — creating meaningful
              relationships that drive results and maximize revenue potential across all digital channels.
            </p>

            <Link href="/auth/signup">
              <Button variant="outline" className="rounded-full font-semibold group">
                Join the platform
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>
          </motion.div>

          {/* Right: stat cards */}
          <div className="flex flex-col gap-4">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 32 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
                viewport={{ once: true, margin: "-60px" }}
                className="flex items-start gap-5 p-5 rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm hover:border-border hover:shadow-sm transition-all duration-200"
              >
                <div className="icon-brand shrink-0 flex h-12 w-12 items-center justify-center rounded-xl">
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span
                      className="text-3xl font-bold text-foreground"
                      style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
                    >
                      {stat.value}
                    </span>
                    <span className="text-sm font-semibold text-muted-foreground">{stat.label}</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{stat.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </section>
  )
}