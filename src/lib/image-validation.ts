import { AdSizeType } from '@prisma/client'
import { getAdSizeById } from './ad-sizes'

// Import sharp only on server side
const sharp = typeof window === 'undefined' ? require('sharp') : null

export interface ImageValidationResult {
  isValid: boolean
  errors: string[]
  metadata?: {
    width: number
    height: number
    format: string
    size: number
  }
}

export interface AdImageRequirements {
  width: number
  height: number
  maxFileSize: number
  allowedFormats: string[]
  minQuality?: number
}

// Get image requirements for ad size type
export function getImageRequirements(sizeType: AdSizeType): AdImageRequirements {
  const adSize = getAdSizeById(sizeType.toLowerCase())
  
  if (!adSize || (adSize.width === 0 && adSize.height === 0)) {
    // Responsive ad - flexible requirements
    return {
      width: 0, // Any width
      height: 0, // Any height
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedFormats: ['jpeg', 'jpg', 'png', 'webp', 'gif'],
      minQuality: 70
    }
  }

  return {
    width: adSize.width,
    height: adSize.height,
    maxFileSize: 5 * 1024 * 1024, // 5MB for standard ads
    allowedFormats: ['jpeg', 'jpg', 'png', 'webp', 'gif'],
    minQuality: 80
  }
}

// An image may be the ad's exact size (1x) or double it (2x, sharp on phones).
// The ad itself keeps its normal width and height either way.
const IMAGE_SCALES = [1, 2]

// Which scale an image matches, or undefined when it fits neither
export function getImageScale(
  width: number,
  height: number,
  requirements: Pick<AdImageRequirements, 'width' | 'height'>,
  tolerancePercent: number = 5
): number | undefined {
  const tolerance = tolerancePercent / 100
  const fits = (actual: number, wanted: number) => Math.abs(actual - wanted) <= wanted * tolerance

  return IMAGE_SCALES.find((scale) =>
    fits(width, requirements.width * scale) && fits(height, requirements.height * scale)
  )
}

// Validate image against ad size requirements
export async function validateAdImage(
  imageBuffer: Buffer,
  sizeType: AdSizeType,
  tolerancePercent: number = 5
): Promise<ImageValidationResult> {
  const errors: string[] = []
  
  if (!sharp) {
    throw new Error('Sharp is not available on client side')
  }
  
  try {
    const metadata = await sharp(imageBuffer).metadata()
    const requirements = getImageRequirements(sizeType)
    
    if (!metadata.width || !metadata.height) {
      errors.push('Unable to read image dimensions')
      return { isValid: false, errors }
    }

    // Check file size
    if (imageBuffer.length > requirements.maxFileSize) {
      errors.push(`Image size (${(imageBuffer.length / 1024 / 1024).toFixed(2)}MB) exceeds maximum allowed (${requirements.maxFileSize / 1024 / 1024}MB)`)
    }

    // Check format
    if (metadata.format && !requirements.allowedFormats.includes(metadata.format)) {
      errors.push(`Image format '${metadata.format}' not allowed. Supported formats: ${requirements.allowedFormats.join(', ')}`)
    }

    // Check dimensions for non-responsive ads
    if (requirements.width > 0 && requirements.height > 0) {
      if (!getImageScale(metadata.width, metadata.height, requirements, tolerancePercent)) {
        const sizes = IMAGE_SCALES.map((scale) => `${requirements.width * scale}×${requirements.height * scale}px`)
        errors.push(`Image is ${metadata.width}×${metadata.height}px. For ${sizeType} it must be ${sizes.join(' or ')} (±${tolerancePercent}%)`)
      }
    }

    // Check minimum dimensions for responsive ads
    if (requirements.width === 0 && requirements.height === 0) {
      if (metadata.width < 300 || metadata.height < 150) {
        errors.push('Responsive ads must be at least 300x150 pixels')
      }
      if (metadata.width > 1920 || metadata.height > 1080) {
        errors.push('Image dimensions too large. Maximum 1920x1080 pixels')
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      metadata: {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format || 'unknown',
        size: imageBuffer.length
      }
    }
  } catch (error) {
    return {
      isValid: false,
      errors: ['Invalid image file or corrupted data']
    }
  }
}

// Optimize image for ad serving
export async function optimizeAdImage(
  imageBuffer: Buffer,
  sizeType: AdSizeType,
  quality: number = 85
): Promise<Buffer> {
  if (!sharp) {
    throw new Error('Sharp is not available on client side')
  }
  
  const requirements = getImageRequirements(sizeType)
  
  let pipeline = sharp(imageBuffer)
    .jpeg({ quality, progressive: true })
    .png({ compressionLevel: 9, progressive: true })
    .webp({ quality })

  // Resize if needed for specific ad sizes
  if (requirements.width > 0 && requirements.height > 0) {
    const { width = 0, height = 0 } = await sharp(imageBuffer).metadata()
    const scale = getImageScale(width, height, requirements) ?? 1
    pipeline = pipeline.resize(requirements.width * scale, requirements.height * scale, {
      fit: 'cover',
      position: 'center'
    })
  }

  return pipeline.toBuffer()
}