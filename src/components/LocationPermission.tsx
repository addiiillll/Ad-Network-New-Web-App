"use client"

import { useState, useEffect } from 'react'
import { MapPin, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useGeolocation } from '@/hooks/use-geolocation'
import { useSession } from 'next-auth/react'

interface LocationPermissionProps {
  onLocationCaptured?: (latitude: number, longitude: number) => void
  onSkip?: () => void
  showSkipOption?: boolean
}

export function LocationPermission({ 
  onLocationCaptured, 
  onSkip, 
  showSkipOption = true 
}: LocationPermissionProps) {
  const { data: session } = useSession()
  const [dismissed, setDismissed] = useState(false)
  const [locationCaptured, setLocationCaptured] = useState(false)
  const [hasExistingLocation, setHasExistingLocation] = useState(false)
  const { latitude, longitude, error, loading, permission, requestLocation } = useGeolocation()

  // Check if user already has location data or browser permission
  useEffect(() => {
    const checkLocationStatus = async () => {
      // Check browser permission first
      if (navigator.permissions) {
        try {
          const permission = await navigator.permissions.query({ name: 'geolocation' })
          if (permission.state === 'granted') {
            // Auto-capture location if permission already granted
            requestLocation()
            return
          }
        } catch (error) {
          console.error('Permission check failed:', error)
        }
      }
      
      // Check if user already has location data in database
      if (!session?.user?.id) return
      
      try {
        const response = await fetch('/api/user/profile')
        if (response.ok) {
          const userData = await response.json()
          if (userData.latitude && userData.longitude) {
            setHasExistingLocation(true)
          }
        }
      } catch (error) {
        console.error('Failed to check existing location:', error)
      }
    }

    checkLocationStatus()
  }, [session, requestLocation])

  // Auto-call callback when location is captured
  useEffect(() => {
    if (latitude && longitude && !locationCaptured) {
      onLocationCaptured?.(latitude, longitude)
      setLocationCaptured(true)
    }
  }, [latitude, longitude, locationCaptured, onLocationCaptured])

  if (dismissed || hasExistingLocation || locationCaptured) {
    return null
  }

  const handleEnableLocation = () => {
    requestLocation()
  }

  const handleSkip = () => {
    setDismissed(true)
    onSkip?.()
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-brand">
            <MapPin className="size-[18px]" />
          </span>
          <div>
            <p className="text-sm font-medium text-primary-text">Share your location</p>
            <p className="text-xs leading-5 text-muted-text">Helps our team when they review your account. It does not change your ads or earnings.</p>
          </div>
        </div>
        {showSkipOption && (
          <button
            type="button"
            onClick={handleSkip}
            aria-label="Dismiss"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-text transition-colors hover:text-primary-text"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <Button
          type="button"
          onClick={handleEnableLocation}
          disabled={loading}
          className="h-10 flex-1 rounded-md bg-brand text-sm font-semibold text-primary-foreground hover:bg-brand-hover"
        >
          {loading ? 'Getting location…' : 'Share location'}
        </Button>
        {showSkipOption && (
          <Button
            type="button"
            variant="outline"
            onClick={handleSkip}
            className="h-10 rounded-md border-border bg-surface px-5 text-sm"
          >
            Skip
          </Button>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  )
}