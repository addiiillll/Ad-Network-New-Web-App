"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowRight, Mail, CheckCircle, Shield, Clock, XCircle } from "lucide-react"

const benefits = [
  { icon: Shield, label: "No Setup Fees", desc: "Start completely free" },
  { icon: Clock, label: "24/7 Support", desc: "Always here to help" },
  { icon: XCircle, label: "Cancel Anytime", desc: "No lock-in contracts" },
]

export function GetEarlyAccess() {
  const ref = useRef<HTMLElement>(null)
  const [email, setEmail] = useState("")
  const [isSubmitted, setIsSubmitted] = useState(false)

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const bgY = useTransform(scrollYProgress, [0, 1], [100, -100])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) setIsSubmitted(true)
  }

  return (
    <section
      ref={ref}
      className="relative py-28 lg:py-36 overflow-hidden bg-background"
    >
      {/* Background layers */}
      <motion.div style={{ y: bgY }} className="absolute inset-0 grid-background opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-transparent to-background/60" />

      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">

          {/* Section label */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            viewport={{ once: true, margin: "-80px" }}
            className="flex justify-center mb-6"
          >
            <span className="section-label">Get Early Access</span>
          </motion.div>

          {/* Headline */}
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: "easeOut" }}
            viewport={{ once: true }}
            className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-[1.08] text-foreground mb-5"
            style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
          >
            Ready to transform your{" "}
            <span className="gradient-text">advertising strategy?</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease: "easeOut" }}
            viewport={{ once: true }}
            className="text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed"
          >
            Join the waitlist for early access to our revolutionary ad network platform.
            Be among the first to experience the future of digital advertising.
          </motion.p>

          {/* Form OR Success */}
          {!isSubmitted ? (
            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.28, ease: "easeOut" }}
              viewport={{ once: true }}
              className="mb-10"
            >
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto p-1.5 rounded-full border border-border/60 bg-card/60 backdrop-blur-sm shadow-sm">
                <div className="relative flex-1">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-10 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  size="sm"
                  className="h-10 px-6 rounded-full font-semibold text-sm whitespace-nowrap shrink-0"
                >
                  Get Early Access
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                No spam, ever. Unsubscribe at any time.
              </p>
            </motion.form>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="mb-10 mx-auto max-w-sm p-6 rounded-2xl border border-border/50 bg-card/60 backdrop-blur-sm"
            >
              <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-foreground mb-1">You're on the list!</h3>
              <p className="text-sm text-muted-foreground">
                We'll notify you as soon as early access is available.
              </p>
            </motion.div>
          )}

          {/* Benefit chips */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4, ease: "easeOut" }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
          >
            {benefits.map((b, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <div className="icon-brand flex h-7 w-7 shrink-0 items-center justify-center rounded-full">
                  <b.icon className="h-3.5 w-3.5" />
                </div>
                <div>
                  <span className="font-semibold text-foreground">{b.label}</span>
                  <span className="text-muted-foreground"> — {b.desc}</span>
                </div>
              </div>
            ))}
          </motion.div>

        </div>
      </div>

      {/* Decorative floating orbs */}
      <motion.div
        animate={{ y: [0, -12, 0], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-16 left-8 w-24 h-24 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(99,102,241,0.22), transparent 70%)", filter: "blur(8px)" }}
      />
      <motion.div
        animate={{ y: [0, 14, 0], opacity: [0.15, 0.4, 0.15] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-16 right-8 w-32 h-32 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(99,102,241,0.16), transparent 70%)", filter: "blur(12px)" }}
      />
    </section>
  )
}