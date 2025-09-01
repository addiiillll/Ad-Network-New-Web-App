import crypto from 'crypto'

/**
 * Generate API signature for request authentication
 */
export function generateSignature(
  apiKey: string,
  apiSecret: string,
  timestamp: number,
  requestData?: any
): string {
  const payload = `${apiKey}:${timestamp}:${requestData ? JSON.stringify(requestData) : ''}`
  return crypto.createHmac('sha256', apiSecret).update(payload).digest('hex')
}

/**
 * Verify API signature
 */
export function verifySignature(
  apiKey: string,
  apiSecret: string,
  timestamp: number,
  signature: string,
  requestData?: any
): boolean {
  // Check timestamp (prevent replay attacks - 5 minute window)
  const now = Date.now()
  const timestampAge = now - timestamp
  if (timestampAge > 5 * 60 * 1000) { // 5 minutes
    return false
  }

  const expectedSignature = generateSignature(apiKey, apiSecret, timestamp, requestData)
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  )
}