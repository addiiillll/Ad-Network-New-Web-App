"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import { UserPlus, Settings, TrendingUp, Zap } from "lucide-react"

const steps = [
  {
    icon: UserPlus,
    title: "Sign Up & Connect",
    description: "Join as a publisher or advertiser. Our quick onboarding gets you live in minutes.",
  },
  {
    icon: Settings,
    title: "Configure & Target",
    description: "Set up campaigns with precision targeting and granular budget controls.",
  },
  {
    icon: Zap,
    title: "Real-time Bidding",
    description: "Our algorithm matches the best ads with the right audience in milliseconds.",
  },
  {
    icon: TrendingUp,
    title: "Track & Optimize",
    description: "Monitor performance with rich analytics and optimize for maximum ROI.",
  },
]

export function HowItWorks() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const bgY = useTransform(scrollYProgress, [0, 1], [60, -60])

  return (
    <section
      id="how-it-works"
      ref={ref}
      className="relative py-28 lg:py-36 overflow-hidden bg-background"
    >
      <motion.div style={{ y: bgY }} className="absolute inset-0 grid-background opacity-50" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-transparent to-background/70" />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true, margin: "-80px" }}
          className="text-center max-w-2xl mx-auto mb-20"
        >
          <span className="section-label mb-6 inline-flex">How It Works</span>
          <h2
            className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.1] text-foreground mb-5"
            style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
          >
            Simple steps to{" "}
            <span className="gradient-text">get results faster.</span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            From setup to optimization, our streamlined process ensures you get the most out
            of your advertising efforts.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.12, ease: "easeOut" }}
              viewport={{ once: true, margin: "-40px" }}
              className="group relative"
            >
              {/* Connector line (desktop) */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-full w-full h-px z-10">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    transition={{ duration: 0.7, delay: 0.3 + index * 0.12, ease: "easeOut" }}
                    viewport={{ once: true }}
                    className="h-full origin-left"
                    style={{ background: "linear-gradient(to right, oklch(from var(--brand) l c h / 40%), transparent)" }}
                  />
                </div>
              )}

              <div className="h-full rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm p-7 hover:border-border hover:shadow-md hover:-translate-y-1 transition-all duration-250">

                {/* Step number — large faded background */}
                <div
                  className="absolute -top-3 -right-2 text-7xl font-black text-muted-foreground/[0.06] select-none pointer-events-none leading-none"
                  style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
                  aria-hidden
                >
                  {String(index + 1).padStart(2, "0")}
                </div>

                {/* Icon */}
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 + index * 0.12 }}
                  viewport={{ once: true }}
                  className="icon-brand mb-5 flex h-12 w-12 items-center justify-center rounded-xl group-hover:scale-105 transition-transform duration-250"
                >
                  <step.icon className="h-5 w-5" />
                </motion.div>

                {/* Step badge */}
                <div className="icon-brand mb-3 inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full">
                  Step {index + 1}
                </div>

                <h3 className="text-[17px] font-bold text-foreground mb-2 leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}