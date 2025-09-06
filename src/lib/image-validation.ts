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
      const tolerance = tolerancePercent / 100
      const minWidth = requirements.width * (1 - tolerance)
      const maxWidth = requirements.width * (1 + tolerance)
      const minHeight = requirements.height * (1 - tolerance)
      const maxHeight = requirements.height * (1 + tolerance)

      if (metadata.width < minWidth || metadata.width > maxWidth) {
        errors.push(`Image width (${metadata.width}px) must be between ${Math.round(minWidth)}px and ${Math.round(maxWidth)}px for ${sizeType}`)
      }

      if (metadata.height < minHeight || metadata.height > maxHeight) {
        errors.push(`Image height (${metadata.height}px) must be between ${Math.round(minHeight)}px and ${Math.round(maxHeight)}px for ${sizeType}`)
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
    pipeline = pipeline.resize(requirements.width, requirements.height, {
      fit: 'cover',
      position: 'center'
    })
  }

  return pipeline.toBuffer()
}