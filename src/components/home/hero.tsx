"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight, Play, TrendingUp, Zap } from "lucide-react"
import { motion } from "framer-motion"
import Link from "next/link"

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background">
      {/* Grid Background */}
      <div className="absolute inset-0 grid-background dark:grid-background opacity-50" />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />

      <div className="relative z-10 container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Main Hero Content */}
          <div className="text-center lg:text-left max-w-5xl mx-auto lg:mx-0">
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-light tracking-tight leading-tight text-foreground mb-8"
            >
              The complete platform to <span className="text-balance">connect advertisers and publishers.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="text-xl text-muted-foreground max-w-3xl mx-auto mb-12 leading-relaxed"
            >
              Your network's toolkit to stop configuring and start innovating. Seamlessly serve, optimize, and scale the
              best ad experiences with our platform.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
            >
              <Button size="lg" className="px-8 py-4 text-lg font-medium">
                <Link href={'/auth/signup'}>
                  Signup
                </Link>
              </Button>
              <Button variant="outline" size="lg" className="px-8 py-4 text-lg font-medium bg-transparent">
                <Play className="w-5 h-5 mr-2" />
                Watch demo
              </Button>
            </motion.div>
          </div>

          {/* GIF Aside */}
          <aside className="flex justify-center items-center">
            <motion.div
              initial={{ opacity: 0, x: 150 }} // start hidden, off to the right
              animate={{ opacity: 1, x: 0 }}   // animate into view
              transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
              className="w-full max-w-md aspect-square bg-muted/20 rounded-lg flex items-center justify-center shadow-lg overflow-hidden"
            >
              {/* Place your GIF here */}
              <img
                src="/your-gif.gif"
                alt="Demo GIF"
                className="w-full h-full object-cover rounded-lg"
              />
            </motion.div>
          </aside>

        </div>
      </div>
    </section>
  )
}
