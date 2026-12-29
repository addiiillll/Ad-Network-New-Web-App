/**
 * Tracking utility functions for the Ad Network
 */

import { createHmac, randomUUID, timingSafeEqual } from "crypto"

export type TrackingEventType = "IMPRESSION" | "CLICK" | "CONVERSION"

export interface TrackingData {
  campaignId: string
  adId: string
  adSpaceId: string
  timestamp: number
  // Random UUID, unique to one served ad. Billing counts each event once per serveId.
  serveId: string
}

export type TrackingCheck =
  | { valid: true; data: TrackingData }
  | { valid: false; reason: "malformed" | "forged" | "expired"; adId?: string }

const HOUR_MS = 60 * 60 * 1000

// How long after the ad was served each event may still be counted.
const MAX_AGE_MS: Record<TrackingEventType, number> = {
  IMPRESSION: 24 * HOUR_MS,
  CLICK: 24 * HOUR_MS,
  CONVERSION: 30 * 24 * HOUR_MS,
}

const CLOCK_SKEW_MS = 60 * 1000

function signTrackingPayload(payload: string): string {
  const secret = process.env.TRACKING_SECRET || process.env.NEXTAUTH_SECRET
  if (!secret) {
    throw new Error("TRACKING_SECRET or NEXTAUTH_SECRET must be set to sign tracking IDs")
  }
  return createHmac("sha256", secret).update(`adnet-tracking-v1:${payload}`).digest("hex").slice(0, 32)
}

/**
 * Generate a signed tracking ID for one served ad.
 * Format: campaignId_adId_adSpaceId_timestamp_serveId_signature
 */
export function generateTrackingId(
  campaignId: string,
  adId: string,
  adSpaceId: string,
  now: number = Date.now()
): string {
  const payload = [campaignId, adId, adSpaceId, now, randomUUID()].join("_")
  return `${payload}_${signTrackingPayload(payload)}`
}

/**
 * Check that a tracking ID was issued by this server and is still fresh enough
 * for the given event. Only the data of a valid result may be used for billing.
 */
export function verifyTrackingId(
  trackingId: string,
  type: TrackingEventType,
  now: number = Date.now()
): TrackingCheck {
  const parts = typeof trackingId === "string" ? trackingId.split("_") : []
  if (parts.length < 4) {
    return { valid: false, reason: "malformed" }
  }

  const [campaignId, adId, adSpaceId, timestamp, serveId, signature] = parts

  // Anything without a matching signature, including IDs from before signing
  // existed. adId is returned only so a click can still reach the ad's page.
  if (parts.length !== 6) {
    return { valid: false, reason: "forged", adId }
  }
  const expected = Buffer.from(signTrackingPayload(parts.slice(0, 5).join("_")))
  const received = Buffer.from(signature)
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return { valid: false, reason: "forged", adId }
  }

  const age = now - Number(timestamp)
  if (age > MAX_AGE_MS[type] || age < -CLOCK_SKEW_MS) {
    return { valid: false, reason: "expired", adId }
  }

  return { valid: true, data: { campaignId, adId, adSpaceId, timestamp: Number(timestamp), serveId } }
}

/**
 * House ads are never billed, so their IDs are not signed.
 */
export function isFallbackTrackingId(trackingId: string): boolean {
  return trackingId.startsWith("fallback_")
}

/**
 * True when a write failed because the row already exists (Prisma P2002).
 */
export function isUniqueViolation(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === "P2002"
}

/**
 * Extract client IP address from request headers
 */
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  const remoteAddr = request.headers.get('remote-addr')
  
  if (forwarded) {
    // x-forwarded-for can contain multiple IPs, take the first one
    return forwarded.split(',')[0].trim()
  }
  
  if (realIP) {
    return realIP.trim()
  }
  
  if (remoteAddr) {
    return remoteAddr.trim()
  }
  
  return 'unknown'
}

/**
 * Sanitize user agent string
 */
export function sanitizeUserAgent(userAgent: string): string {
  if (!userAgent || typeof userAgent !== 'string') {
    return 'unknown'
  }
  
  // Limit length and remove potentially harmful characters
  return userAgent
    .slice(0, 500)
    .replace(/[<>'"]/g, '')
    .trim()
}

/**
 * Sanitize referrer URL
 */
export function sanitizeReferrer(referrer: string): string {
  if (!referrer || typeof referrer !== 'string') {
    return ''
  }
  
  try {
    const url = new URL(referrer)
    // Only keep the origin and pathname, remove query params and fragments for privacy
    return `${url.origin}${url.pathname}`
  } catch (error) {
    // If URL is invalid, return empty string
    return ''
  }
}

/**
 * Generate a fallback ad for when no campaigns are available
 */
export function getFallbackAd(request: any) {
  return {
    id: 'fallback',
    campaignId: 'fallback',
    title: 'Advertise Here',
    description: 'Reach your target audience with our ad network',
    imageUrl: `${process.env.NEXT_PUBLIC_APP_URL}/images/fallback-ad.svg`,
    clickUrl: `${process.env.NEXT_PUBLIC_APP_URL}/auth/signup?role=advertiser`,
    format: request.format || 'BANNER',
    width: request.width || 300,
    height: request.height || 250,
    tracking: {
      impression: `${process.env.NEXT_PUBLIC_APP_URL}/api/tracking/impression?id=fallback_fallback_${request.adSpaceId}_${Date.now()}`,
      click: `${process.env.NEXT_PUBLIC_APP_URL}/api/tracking/click?id=fallback_fallback_${request.adSpaceId}_${Date.now()}`,
      conversion: `${process.env.NEXT_PUBLIC_APP_URL}/api/tracking/conversion?id=fallback_fallback_${request.adSpaceId}_${Date.now()}`
    }
  }
}

/**
 * Calculate CTR (Click-Through Rate)
 */
export function calculateCTR(clicks: number, impressions: number): number {
  if (impressions === 0) return 0
  return (clicks / impressions) * 100
}

/**
 * Calculate CPC (Cost Per Click)
 */
export function calculateCPC(cost: number, clicks: number): number {
  if (clicks === 0) return 0
  return cost / clicks
}

/**
 * Calculate CPM (Cost Per Mille/Thousand Impressions)
 */
export function calculateCPM(cost: number, impressions: number): number {
  if (impressions === 0) return 0
  return (cost / impressions) * 1000
}

/**
 * Calculate CPA (Cost Per Acquisition)
 */
export function calculateCPA(cost: number, conversions: number): number {
  if (conversions === 0) return 0
  return cost / conversions
}

/**
 * Calculate ROAS (Return on Ad Spend)
 */
export function calculateROAS(revenue: number, cost: number): number {
  if (cost === 0) return 0
  return revenue / cost
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number, currency: string = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

/**
 * Format large numbers with appropriate suffixes
 */
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

/**
 * Check if a timestamp is within a certain time window
 */
export function isWithinTimeWindow(timestamp: Date, windowMs: number): boolean {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  return diff <= windowMs
}

/**
 * Generate a unique session ID for tracking
 */
export function generateSessionId(): string {
  return `sess_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
}
