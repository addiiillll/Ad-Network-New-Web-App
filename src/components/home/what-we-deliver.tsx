"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import { Shield, Zap, BarChart3, Globe, Target, IndianRupee, ArrowRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

const features = [
  {
    icon: Shield,
    title: "Fraud Protection",
    description: "Advanced AI-powered fraud detection keeps your campaigns safe and your budget protected.",
    lightBg: "#dcfce7", lightBorder: "#86efac", lightColor: "#16a34a",
    darkBg: "#052e16", darkBorder: "#166534", darkColor: "#4ade80",
  },
  {
    icon: Zap,
    title: "Real-time Optimization",
    description: "Intelligent algorithms continuously optimize your campaigns for maximum performance.",
    lightBg: "#fef9c3", lightBorder: "#fde047", lightColor: "#ca8a04",
    darkBg: "#1c1508", darkBorder: "#713f12", darkColor: "#facc15",
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Comprehensive reporting and insights to track every aspect of your advertising performance.",
    lightBg: "#eef2ff", lightBorder: "#c7d2fe", lightColor: "#6366f1",
    darkBg: "#1e1b4b", darkBorder: "#3730a3", darkColor: "#a5b4fc",
  },
  {
    icon: Globe,
    title: "Global Reach",
    description: "Access premium inventory worldwide with our extensive network of quality publishers.",
    lightBg: "#dbeafe", lightBorder: "#93c5fd", lightColor: "#2563eb",
    darkBg: "#0c1a2e", darkBorder: "#1e3a5f", darkColor: "#60a5fa",
  },
  {
    icon: Target,
    title: "Precision Targeting",
    description: "Reach your ideal audience with granular targeting options and behavioral insights.",
    lightBg: "#fee2e2", lightBorder: "#fca5a5", lightColor: "#dc2626",
    darkBg: "#2d0a0a", darkBorder: "#7f1d1d", darkColor: "#f87171",
  },
  {
    icon: IndianRupee,
    title: "Revenue Optimization",
    description: "Maximize your earnings with dynamic pricing and yield optimization technology.",
    lightBg: "#d1fae5", lightBorder: "#6ee7b7", lightColor: "#059669",
    darkBg: "#012118", darkBorder: "#064e3b", darkColor: "#34d399",
  },
]

export function WhatWeDeliver() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const bgY = useTransform(scrollYProgress, [0, 1], [80, -80])

  return (
    <section
      id="what-we-deliver"
      ref={ref}
      className="relative py-28 lg:py-36 overflow-hidden bg-muted/30"
    >
      <motion.div style={{ y: bgY }} className="absolute inset-0 dot-background opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-muted/10 to-transparent" />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true, margin: "-80px" }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <span className="section-label mb-6 inline-flex">What We Deliver</span>
          <h2
            className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.1] text-foreground mb-5"
            style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
          >
            Everything you need to{" "}
            <span className="gradient-text">succeed in digital ads.</span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Our comprehensive platform delivers the tools, insights, and technology you need to drive meaningful results.
          </p>
        </motion.div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: (index % 3) * 0.1, ease: "easeOut" }}
              viewport={{ once: true, margin: "-40px" }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="group relative rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-7 hover:border-border hover:shadow-lg dark:hover:shadow-black/30 transition-all duration-250 overflow-hidden"
            >
              {/* Left border accent on hover */}
              <div
                className="absolute left-0 top-6 bottom-6 w-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-250"
                style={{ background: `var(--feature-color, #6366f1)` }}
              />

              {/* Icon */}
              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 + (index % 3) * 0.1 }}
                viewport={{ once: true }}
                className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl transition-colors duration-250 feature-icon"
              >
                <feature.icon className="h-5 w-5" />
              </motion.div>

              <h3 className="text-[17px] font-bold text-foreground mb-2.5 leading-snug">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>

              {/* Inject per-feature scoped CSS vars */}
              <style>{`
                .group:nth-child(${index + 1}) .feature-icon {
                  background: ${feature.lightBg};
                  border: 1px solid ${feature.lightBorder};
                  color: ${feature.lightColor};
                }
                .dark .group:nth-child(${index + 1}) .feature-icon {
                  background: ${feature.darkBg};
                  border-color: ${feature.darkBorder};
                  color: ${feature.darkColor};
                }
                .group:nth-child(${index + 1}) {
                  --feature-color: ${feature.lightColor};
                }
                .dark .group:nth-child(${index + 1}) {
                  --feature-color: ${feature.darkColor};
                }
              `}</style>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4, ease: "easeOut" }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <p className="text-muted-foreground mb-5 text-base max-w-lg mx-auto">
            Ready to experience the future of digital advertising? Join thousands of publishers and advertisers who trust our platform.
          </p>
          <Link href="/auth/signup">
            <Button className="rounded-full font-semibold h-11 px-7 shadow-sm group">
              Get Started Today
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform" />
            </Button>
          </Link>
        </motion.div>

      </div>
    </section>
  )
}