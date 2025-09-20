"use client"
import { Hero } from "@/components/home/hero"
import { AboutUs } from "@/components/home/about-us"
import { HowItWorks } from "@/components/home/how-it-works"
import { WhatWeDeliver } from "@/components/home/what-we-deliver"
import { GetEarlyAccess } from "@/components/home/get-early-access"
import { MacbookScroll } from "@/components/ui/macbook-scroll"
import { motion } from "framer-motion"
import React from "react"

function AboutUsWrapper() {
  return (
    <section className="bg-muted/30">
      <AboutUs />
    </section>
  )
}

function GetEarlyAccessWrapper() {
  return (
    <section className="bg-muted/30">
      <GetEarlyAccess />
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <AboutUsWrapper />
      <HowItWorks />
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-muted/50">
        <div className="absolute inset-0 grid-background dark:grid-background opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-b from-muted/50 via-muted/80 to-muted/50" />
        
        <div className="relative z-10 container mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              viewport={{ once: true, margin: "-100px" }}
              className="text-center lg:text-left max-w-5xl mx-auto lg:mx-0"
            >
              <h2 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-light tracking-tight leading-tight text-foreground mb-8">
                Experience our <span className="text-balance">powerful dashboard.</span>
              </h2>
              
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto lg:mx-0 mb-12 leading-relaxed">
                Intuitive analytics, real-time insights, and seamless campaign management all in one place.
              </p>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 150 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
              viewport={{ once: true }}
              className="flex justify-center items-center"
            >
              <div className="w-full max-w-2xl">
                <MacbookScroll
                  src="/dashboard-preview.png"
                  showGradient
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      <WhatWeDeliver />
      <GetEarlyAccessWrapper />
    </>
  )
}
