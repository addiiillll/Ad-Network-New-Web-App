"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Upload, X, Check, AlertCircle, Image as ImageIcon } from "lucide-react"
import { AdSizeType } from "@/lib/types"
// Client-side image requirements (without Sharp dependency)
function getClientImageRequirements(sizeType: AdSizeType) {
  const adSize = getAdSizeById(sizeType.toLowerCase())
  
  if (!adSize || (adSize.width === 0 && adSize.height === 0)) {
    return {
      width: 0,
      height: 0,
      maxFileSize: 10 * 1024 * 1024,
      allowedFormats: ['jpeg', 'jpg', 'png', 'webp', 'gif']
    }
  }

  return {
    width: adSize.width,
    height: adSize.height,
    maxFileSize: 5 * 1024 * 1024,
    allowedFormats: ['jpeg', 'jpg', 'png', 'webp', 'gif']
  }
}
import { formatAdSizeDisplay, getAdSizeById } from "@/lib/ad-sizes"
import { toast } from "sonner"

interface ImageUploadProps {
  sizeType: AdSizeType
  onUploadSuccess: (url: string, publicId: string) => void
  onUploadError?: (error: string) => void
  disabled?: boolean
}

export function ImageUpload({ sizeType, onUploadSuccess, onUploadError, disabled }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const requirements = getClientImageRequirements(sizeType)
  const adSize = getAdSizeById(sizeType.toLowerCase())

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file')
      return
    }

    if (file.size > requirements.maxFileSize) {
      toast.error(`File size too large. Maximum ${requirements.maxFileSize / 1024 / 1024}MB allowed`)
      return
    }

    // Show preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string)
    }
    reader.readAsDataURL(file)

    uploadImage(file)
  }

  const uploadImage = async (file: File) => {
    setIsUploading(true)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append('image', file)
      formData.append('sizeType', sizeType)

      const response = await fetch('/api/upload/image', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Upload failed')
      }

      setUploadProgress(100)
      onUploadSuccess(data.url, data.publicId)
      toast.success('Image uploaded successfully!')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed'
      onUploadError?.(errorMessage)
      toast.error(errorMessage)
      setPreviewUrl(null)
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
  }

  const clearPreview = () => {
    setPreviewUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-4">
      {/* Requirements Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <ImageIcon className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Image Requirements</h4>
              <div className="text-sm text-blue-700 mt-1 space-y-1">
                {adSize && requirements.width > 0 ? (
                  <>
                    <p>Size: {formatAdSizeDisplay(adSize)} (±5% tolerance)</p>
                    <p>
                      Best: {requirements.width * 2}×{requirements.height * 2}px, double size, so it looks sharp on phones
                    </p>
                  </>
                ) : (
                  <p>Responsive size: Minimum 300×150px, Maximum 1920×1080px</p>
                )}
                <p>Formats: {requirements.allowedFormats.join(', ').toUpperCase()}</p>
                <p>Max file size: {requirements.maxFileSize / 1024 / 1024}MB</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload Area */}
      <Card 
        className={`border-2 border-dashed transition-colors ${
          dragActive 
            ? 'border-primary bg-primary/5' 
            : 'border-gray-300 hover:border-gray-400'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <CardContent className="pt-6">
          <div className="text-center">
            {previewUrl ? (
              <div className="space-y-4">
                <div className="relative inline-block">
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="max-w-full max-h-48 rounded-lg shadow-md"
                  />
                  {!isUploading && (
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation()
                        clearPreview()
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
                
                {isUploading && (
                  <div className="space-y-2">
                    <Progress value={uploadProgress} className="w-full" />
                    <p className="text-sm text-muted-foreground">
                      Uploading and validating image...
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                  <Upload className="w-6 h-6 text-gray-600" />
                </div>
                <div>
                  <p className="text-lg font-medium">Drop your image here</p>
                  <p className="text-sm text-muted-foreground">
                    or click to browse files
                  </p>
                </div>
                <Button variant="outline" disabled={disabled}>
                  Select Image
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFileSelect(file)
        }}
        disabled={disabled}
      />
    </div>
  )
}