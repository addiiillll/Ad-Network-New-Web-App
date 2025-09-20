"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import { Shield, Zap, BarChart3, Globe, Target, DollarSign } from "lucide-react"

const features = [
  {
    icon: Shield,
    title: "Fraud Protection",
    description: "Advanced AI-powered fraud detection keeps your campaigns safe and your budget protected."
  },
  {
    icon: Zap,
    title: "Real-time Optimization",
    description: "Intelligent algorithms continuously optimize your campaigns for maximum performance."
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Comprehensive reporting and insights to track every aspect of your advertising performance."
  },
  {
    icon: Globe,
    title: "Global Reach",
    description: "Access premium inventory worldwide with our extensive network of quality publishers."
  },
  {
    icon: Target,
    title: "Precision Targeting",
    description: "Reach your ideal audience with granular targeting options and behavioral insights."
  },
  {
    icon: DollarSign,
    title: "Revenue Optimization",
    description: "Maximize your earnings with dynamic pricing and yield optimization technology."
  }
]

export function WhatWeDeliver() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  })

  const backgroundY1 = useTransform(scrollYProgress, [0, 1], [100, -100])
  const backgroundY2 = useTransform(scrollYProgress, [0, 1], [-50, 50])
  const backgroundOpacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 0.6, 0.6, 0])

  return (
    <section ref={ref} className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      {/* Multiple Parallax Background Layers */}
      <motion.div 
        style={{ y: backgroundY1, opacity: backgroundOpacity }}
        className="absolute inset-0 grid-background dark:grid-background opacity-30" 
      />
      
      <motion.div 
        style={{ y: backgroundY2 }}
        className="absolute inset-0 bg-gradient-to-tr from-muted/5 via-transparent to-primary/5" 
      />

      <motion.div 
        style={{ y: useTransform(scrollYProgress, [0, 1], [20, -20]) }}
        className="absolute inset-0 bg-gradient-to-bl from-transparent via-muted/5 to-transparent" 
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />

      <div className="relative z-10 container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true, margin: "-100px" }}
          className="text-center max-w-5xl mx-auto mb-16"
        >
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight leading-tight text-foreground mb-8">
            Everything you need to <span className="text-balance">succeed in digital advertising.</span>
          </h2>
          
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Our comprehensive platform delivers the tools, insights, and technology you need to maximize 
            your advertising potential and drive meaningful results.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ 
                duration: 0.6, 
                delay: 0.1 + (index % 3) * 0.1, 
                ease: "easeOut" 
              }}
              viewport={{ once: true, margin: "-50px" }}
              whileHover={{ 
                y: -5,
                transition: { duration: 0.2, ease: "easeOut" }
              }}
              className="group"
            >
              <div className="bg-card/50 backdrop-blur-sm rounded-lg p-8 border border-border/50 hover:border-border transition-all duration-300 h-full">
                <motion.div
                  initial={{ scale: 0, rotate: -90 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  transition={{ 
                    duration: 0.5, 
                    delay: 0.3 + (index % 3) * 0.1,
                    ease: "easeOut" 
                  }}
                  viewport={{ once: true }}
                  className="w-16 h-16 mb-6 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors"
                >
                  <feature.icon className="w-8 h-8 text-foreground" />
                </motion.div>

                <h3 className="text-xl font-medium text-foreground mb-4 leading-tight">
                  {feature.title}
                </h3>
                
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>

                {/* Hover Effect Gradient */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  transition={{ 
                    duration: 0.8, 
                    delay: 0.5 + (index % 3) * 0.1,
                    ease: "easeOut" 
                  }}
                  viewport={{ once: true }}
                  className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-primary/50 to-transparent origin-left rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity"
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Ready to experience the future of digital advertising? Join thousands of publishers and advertisers 
            who trust our platform to deliver results.
          </p>
        </motion.div>
      </div>
    </section>
  )
}