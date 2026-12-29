/**
 * Rate Limiter for Ad Network
 * Counts requests per fixed time window in the rate_limits table, so the limits
 * hold across all server instances.
 */

import { prisma } from "@/lib/prisma"

interface RateLimitConfig {
  windowMs: number // Time window in milliseconds
  maxRequests: number // Maximum requests per window
  keyGenerator?: (identifier: string) => string
}

interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetTime: number
  totalHits: number
}

// Roughly one hit in this many also deletes some expired rows
const CLEANUP_CHANCE = 1 / 200

/**
 * Add one to a counter and return it. A single statement, so simultaneous
 * requests on different servers are all counted. Times are UTC, as Prisma stores them.
 */
async function increment(key: string, windowMs: number): Promise<{ count: number; resetTime: number }> {
  const [row] = await prisma.$queryRaw<{ count: number; resetAt: Date }[]>`
    INSERT INTO "rate_limits" AS r ("key", "count", "resetAt")
    VALUES (${key}, 1, timezone('utc', now()) + ${windowMs}::double precision * interval '1 millisecond')
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN r."resetAt" <= timezone('utc', now()) THEN 1 ELSE r."count" + 1 END,
      "resetAt" = CASE WHEN r."resetAt" <= timezone('utc', now()) THEN excluded."resetAt" ELSE r."resetAt" END
    RETURNING "count", "resetAt"`

  if (Math.random() < CLEANUP_CHANCE) {
    await prisma.$executeRaw`
      DELETE FROM "rate_limits" WHERE "key" IN (
        SELECT "key" FROM "rate_limits" WHERE "resetAt" <= timezone('utc', now()) LIMIT 1000 FOR UPDATE SKIP LOCKED
      )`
  }

  return { count: row.count, resetTime: row.resetAt.getTime() }
}

export class RateLimiter {
  private config: RateLimitConfig

  constructor(config: RateLimitConfig) {
    this.config = config
  }

  async checkLimit(identifier: string): Promise<RateLimitResult> {
    const key = this.config.keyGenerator ? this.config.keyGenerator(identifier) : identifier
    
    try {
      const data = await increment(key, this.config.windowMs)
      
      const allowed = data.count <= this.config.maxRequests
      const remaining = Math.max(0, this.config.maxRequests - data.count)
      
      return {
        allowed,
        remaining,
        resetTime: data.resetTime,
        totalHits: data.count
      }
    } catch (error) {
      console.error("Rate limiter error:", error)
      // Fail open - allow request if rate limiter fails
      return {
        allowed: true,
        remaining: this.config.maxRequests - 1,
        resetTime: Date.now() + this.config.windowMs,
        totalHits: 1
      }
    }
  }
}

// Pre-configured rate limiters for different use cases
export const adRequestLimiter = new RateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100, // 100 requests per minute per IP
  keyGenerator: (ip: string) => `ad_request:${ip}`
})

export const clickTrackingLimiter = new RateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 50, // 50 clicks per minute per IP
  keyGenerator: (ip: string) => `click_tracking:${ip}`
})

export const impressionTrackingLimiter = new RateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 200, // 200 impressions per minute per IP
  keyGenerator: (ip: string) => `impression_tracking:${ip}`
})

export const conversionTrackingLimiter = new RateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 10, // 10 conversions per minute per IP
  keyGenerator: (ip: string) => `conversion_tracking:${ip}`
})

// Fraud detection rate limiter (more strict)
export const fraudDetectionLimiter = new RateLimiter({
  windowMs: 5 * 60 * 1000, // 5 minutes
  maxRequests: 20, // 20 requests per 5 minutes for suspicious IPs
  keyGenerator: (ip: string) => `fraud_detection:${ip}`
})

// API key rate limiter
export const apiKeyLimiter = new RateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 1000, // 1000 requests per minute per API key
  keyGenerator: (apiKey: string) => `api_key:${apiKey}`
})

// Helper function to get client IP from request
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  const realIP = request.headers.get("x-real-ip")
  
  if (forwarded) {
    return forwarded.split(",")[0].trim()
  }
  
  if (realIP) {
    return realIP
  }
  
  return "unknown"
}

// Helper function to check if IP is suspicious
export function isSuspiciousIP(ip: string): boolean {
  const suspiciousPatterns = [
    /^127\./, // localhost
    /^192\.168\./, // private network
    /^10\./, // private network
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // private network
    /^0\.0\.0\.0$/, // invalid
    /unknown/i
  ]
  
  return suspiciousPatterns.some(pattern => pattern.test(ip))
}

// Helper function to check if user agent is a bot
export function isBotUserAgent(userAgent: string): boolean {
  if (!userAgent) return true
  
  const botPatterns = [
    /bot/i, /crawler/i, /spider/i, /scraper/i,
    /headless/i, /phantom/i, /selenium/i, /puppeteer/i,
    /curl/i, /wget/i, /python/i, /java/i,
    /postman/i, /insomnia/i, /httpie/i
  ]
  
  return botPatterns.some(pattern => pattern.test(userAgent))
}
