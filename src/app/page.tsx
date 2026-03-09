"use client"
import { Hero } from "@/components/home/hero"
import { AboutUs } from "@/components/home/about-us"
import { HowItWorks } from "@/components/home/how-it-works"
import { WhatWeDeliver } from "@/components/home/what-we-deliver"
import { GetEarlyAccess } from "@/components/home/get-early-access"
import { motion } from "framer-motion"
import { MacbookScroll } from "@/components/ui/macbook-scroll"

export default function Home() {
  return (
    <>
      <Hero />
      <AboutUs />
      <HowItWorks />

      {/* Dashboard showcase section */}
      <section className="relative py-28 lg:py-36 overflow-hidden bg-muted/30">
        <div className="absolute inset-0 grid-background opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-muted/20 to-transparent" />

        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            viewport={{ once: true, margin: "-80px" }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <span className="section-label mb-6 inline-flex">Dashboard</span>
            <h2
              className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.1] text-foreground mb-5"
              style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
            >
              Experience our{" "}
              <span className="gradient-text">powerful dashboard.</span>
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Intuitive analytics, real-time insights, and seamless campaign management all in one place.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <MacbookScroll
              src="/dashboard-preview.png"
              showGradient
            />
          </motion.div>
        </div>
      </section>

      <WhatWeDeliver />
      <GetEarlyAccess />
    </>
  )
}
