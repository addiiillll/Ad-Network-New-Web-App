/**
 * Initialize background services for the Ad Network
 * This should be called when the application starts
 */

import { campaignOptimizer } from "@/lib/jobs/campaign-optimizer"

let servicesInitialized = false

export function initializeServices() {
  if (servicesInitialized) {
    console.log("Services already initialized")
    return
  }

  try {
    console.log("Initializing Ad Network services...")

    // Start campaign optimizer
    campaignOptimizer.start(15 * 60 * 1000) // Run every 15 minutes

    // Mark as initialized
    servicesInitialized = true
    
    console.log("Ad Network services initialized successfully")

    // Graceful shutdown
    process.on('SIGINT', () => {
      console.log("Shutting down Ad Network services...")
      campaignOptimizer.stop()
      process.exit(0)
    })

    process.on('SIGTERM', () => {
      console.log("Shutting down Ad Network services...")
      campaignOptimizer.stop()
      process.exit(0)
    })

  } catch (error) {
    console.error("Failed to initialize services:", error)
  }
}

export function getServicesStatus() {
  return {
    initialized: servicesInitialized,
    campaignOptimizer: {
      running: campaignOptimizer ? true : false
    }
  }
}
