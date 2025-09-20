"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import { UserPlus, Settings, TrendingUp, Zap } from "lucide-react"

const steps = [
  {
    icon: UserPlus,
    title: "Sign Up & Connect",
    description: "Join our platform as a publisher or advertiser. Quick onboarding gets you started in minutes."
  },
  {
    icon: Settings,
    title: "Configure & Target",
    description: "Set up your campaigns with precise targeting options and budget controls that work for you."
  },
  {
    icon: Zap,
    title: "Real-time Bidding",
    description: "Our intelligent algorithm matches the best ads with the right audience in milliseconds."
  },
  {
    icon: TrendingUp,
    title: "Track & Optimize",
    description: "Monitor performance with detailed analytics and optimize for maximum ROI and revenue."
  }
]

export function HowItWorks() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  })

  const backgroundY = useTransform(scrollYProgress, [0, 1], [50, -50])
  const backgroundOpacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 0.5, 0.5, 0])

  return (
    <section ref={ref} className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      {/* Parallax Background Layers */}
      <motion.div 
        style={{ y: backgroundY, opacity: backgroundOpacity }}
        className="absolute inset-0 grid-background dark:grid-background opacity-40" 
      />
      
      <motion.div 
        style={{ y: useTransform(scrollYProgress, [0, 1], [-30, 30]) }}
        className="absolute inset-0 bg-gradient-to-br from-muted/10 via-transparent to-muted/10" 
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
            How our platform <span className="text-balance">works for you.</span>
          </h2>
          
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            From setup to optimization, our streamlined process ensures you get the most out of your advertising efforts.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ 
                duration: 0.6, 
                delay: 0.2 + index * 0.15, 
                ease: "easeOut" 
              }}
              viewport={{ once: true, margin: "-50px" }}
              className="relative"
            >
              {/* Connection Line */}
              {index < steps.length - 1 && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  transition={{ 
                    duration: 0.8, 
                    delay: 0.5 + index * 0.15,
                    ease: "easeOut" 
                  }}
                  viewport={{ once: true }}
                  className="hidden lg:block absolute top-12 left-full w-full h-px bg-gradient-to-r from-muted-foreground/30 to-transparent origin-left"
                />
              )}

              <div className="bg-card/50 backdrop-blur-sm rounded-lg p-8 text-center border border-border/50 hover:border-border transition-colors">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  transition={{ 
                    duration: 0.6, 
                    delay: 0.4 + index * 0.15,
                    ease: "easeOut" 
                  }}
                  viewport={{ once: true }}
                  className="w-16 h-16 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center"
                >
                  <step.icon className="w-8 h-8 text-foreground" />
                </motion.div>

                <h3 className="text-xl font-medium text-foreground mb-4 leading-tight">
                  {step.title}
                </h3>
                
                <p className="text-muted-foreground leading-relaxed">
                  {step.description}
                </p>

                {/* Step Number */}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ 
                    duration: 0.4, 
                    delay: 0.6 + index * 0.15 
                  }}
                  viewport={{ once: true }}
                  className="absolute -top-3 -right-3 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium"
                >
                  {index + 1}
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}