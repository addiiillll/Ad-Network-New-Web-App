import crypto from 'crypto'

// Generate stealth tokens and paths to avoid ad blockers
export function generateInsightsToken(): string {
  return crypto.randomBytes(16).toString('hex')
}

export function generateStealthScriptPath(): string {
  const prefixes = ['core', 'app', 'utils', 'lib', 'main', 'base', 'sys']
  const suffixes = ['js', 'min.js']
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)]
  const hash = crypto.randomBytes(4).toString('hex')
  
  return `${prefix}-${hash}.${suffix}`
}

export function createVerificationMeta(token: string): string {
  return `<meta name="site-verification" content="${token}" />`
}

export function createStealthScript(insightsToken: string, scriptPath: string, domain: string): string {
  return `<script src="${domain}/api/insights/${scriptPath}?t=${insightsToken}" async defer></script>`
}

// Generate session hash for anonymous tracking
export function generateSessionHash(ip: string, userAgent: string): string {
  const anonymizedIp = ip.split('.').slice(0, 3).join('.') + '.0' // Anonymize last octet
  const hash = crypto.createHash('sha256')
  hash.update(anonymizedIp + userAgent + Date.now().toString().slice(0, -5)) // 5-minute window
  return hash.digest('hex').slice(0, 16)
}

// Bot detection patterns
export const BOT_PATTERNS = [
  /bot|crawler|spider|scraper/i,
  /googlebot|bingbot|slurp|duckduckbot/i,
  /facebookexternalhit|twitterbot|linkedinbot/i,
  /headless|phantom|selenium|puppeteer/i
]

export function detectBot(userAgent: string): boolean {
  return BOT_PATTERNS.some(pattern => pattern.test(userAgent))
}

// Device type detection
export function getDeviceType(userAgent: string): string {
  if (/mobile|android|iphone|ipod|blackberry|windows phone/i.test(userAgent)) {
    return 'mobile'
  }
  if (/tablet|ipad/i.test(userAgent)) {
    return 'tablet'
  }
  return 'desktop'
}

// Browser family detection
export function getBrowserFamily(userAgent: string): string {
  if (/chrome/i.test(userAgent)) return 'chrome'
  if (/firefox/i.test(userAgent)) return 'firefox'
  if (/safari/i.test(userAgent)) return 'safari'
  if (/edge/i.test(userAgent)) return 'edge'
  if (/opera/i.test(userAgent)) return 'opera'
  return 'other'
}

// OS family detection
export function getOSFamily(userAgent: string): string {
  // Phones first: Android also says "Linux" and iPhones also say "Mac OS"
  if (/android/i.test(userAgent)) return 'android'
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios'
  if (/windows/i.test(userAgent)) return 'windows'
  if (/macintosh|mac os/i.test(userAgent)) return 'macos'
  if (/linux/i.test(userAgent)) return 'linux'
  return 'other'
}

// Calculate traffic quality score
export function calculateQualityScore(metrics: {
  avgDuration: number
  avgScrollDepth: number
  bounceRate: number
  botTraffic: number
  organicTraffic: number
}): number {
  let score = 0
  
  // Duration score (0-25 points)
  score += Math.min(25, (metrics.avgDuration / 120) * 25) // 2 minutes = max points
  
  // Scroll depth score (0-25 points)
  score += (metrics.avgScrollDepth / 100) * 25
  
  // Bounce rate score (0-25 points) - lower is better
  score += (1 - metrics.bounceRate / 100) * 25
  
  // Bot traffic penalty (0-25 points) - lower is better
  score += Math.max(0, 25 - (metrics.botTraffic / 100) * 25)
  
  return Math.round(Math.min(100, Math.max(0, score)))
}