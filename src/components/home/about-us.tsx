"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import { TrendingUp, Users, Globe } from "lucide-react"

export function AboutUs() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  })

  const y = useTransform(scrollYProgress, [0, 1], [100, -100])
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0])

  return (
    <section ref={ref} className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      {/* Parallax Background */}
      <motion.div 
        style={{ y, opacity }}
        className="absolute inset-0 grid-background dark:grid-background opacity-30" 
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />

      <div className="relative z-10 container mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            viewport={{ once: true, margin: "-100px" }}
            className="text-center lg:text-left max-w-5xl mx-auto lg:mx-0"
          >
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight leading-tight text-foreground mb-8">
              Built for the future of <span className="text-balance">digital advertising.</span>
            </h2>

            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-12 leading-relaxed">
              We're revolutionizing how advertisers and publishers connect, creating meaningful relationships 
              that drive results and maximize revenue potential across all digital channels.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {[
                { icon: Users, label: "10K+", desc: "Active Publishers" },
                { icon: Globe, label: "50M+", desc: "Daily Impressions" },
                { icon: TrendingUp, label: "98%", desc: "Uptime SLA" }
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 + i * 0.1, ease: "easeOut" }}
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <stat.icon className="w-8 h-8 mx-auto mb-4 text-foreground" />
                  <div className="text-3xl font-light text-foreground mb-2">{stat.label}</div>
                  <div className="text-muted-foreground">{stat.desc}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 150 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            viewport={{ once: true }}
            className="flex justify-center items-center"
          >
            <div className="w-full max-w-md aspect-square bg-muted/20 rounded-lg flex items-center justify-center shadow-lg overflow-hidden">
              <div className="text-center p-8">
                <div className="text-6xl font-light text-foreground mb-4">2019</div>
                <div className="text-muted-foreground">Founded with a vision to transform digital advertising</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}