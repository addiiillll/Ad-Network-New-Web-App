import cloudinary from './cloudinary'
import { validateAdImage, optimizeAdImage } from './image-validation'
import { AdSizeType } from '@prisma/client'

export interface UploadResult {
  success: boolean
  url?: string
  publicId?: string
  error?: string
  metadata?: {
    width: number
    height: number
    format: string
    size: number
  }
}

// Upload image to Cloudinary with validation (server-side only)
export async function uploadAdImage(
  imageBuffer: Buffer,
  sizeType: AdSizeType,
  folder: string = 'ad-creatives'
): Promise<UploadResult> {
  if (typeof window !== 'undefined') {
    throw new Error('uploadAdImage can only be used on server side')
  }
  
  try {
    // Validate image first
    const validation = await validateAdImage(imageBuffer, sizeType)
    
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors.join(', ')
      }
    }

    // Optimize image
    const optimizedBuffer = await optimizeAdImage(imageBuffer, sizeType)

    // Upload to Cloudinary
    const result = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          quality: 'auto:good',
          flags: 'progressive',
          context: {
            ad_size_type: sizeType,
            upload_timestamp: Date.now().toString()
          }
        },
        (error, result) => {
          if (error) reject(error)
          else resolve(result)
        }
      ).end(optimizedBuffer)
    })

    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      metadata: validation.metadata
    }
  } catch (error) {
    console.error('Image upload error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed'
    }
  }
}

// Delete image from Cloudinary
export async function deleteAdImage(publicId: string): Promise<boolean> {
  try {
    const result = await cloudinary.uploader.destroy(publicId)
    return result.result === 'ok'
  } catch (error) {
    console.error('Image deletion error:', error)
    return false
  }
}

// Generate optimized image URLs for different contexts
export function generateImageUrl(
  publicId: string,
  options: {
    width?: number
    height?: number
    quality?: number
    format?: string
  } = {}
): string {
  const transformations = []
  
  if (options.width || options.height) {
    transformations.push(`c_fill,w_${options.width || 'auto'},h_${options.height || 'auto'}`)
  }
  
  if (options.quality) {
    transformations.push(`q_${options.quality}`)
  }
  
  if (options.format) {
    transformations.push(`f_${options.format}`)
  }

  const transformation = transformations.length > 0 ? transformations.join(',') + '/' : ''
  
  return `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/${transformation}${publicId}`
}