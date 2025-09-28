"use client"

import { useState, useEffect } from 'react'
import { MapPin, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Enable Location</CardTitle>
          </div>
          {showSkipOption && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSkip}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <CardDescription>
          Help us provide better targeted ads by sharing your location
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        {locationCaptured ? (
          <div className="flex items-center gap-2 text-green-600">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm font-medium">Location captured successfully</span>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <Button
                onClick={handleEnableLocation}
                disabled={loading}
                size="sm"
                className="flex-1"
              >
                {loading ? 'Getting Location...' : 'Enable Location'}
              </Button>
              {showSkipOption && (
                <Button
                  variant="outline"
                  onClick={handleSkip}
                  size="sm"
                >
                  Skip
                </Button>
              )}
            </div>
            {error && (
              <p className="text-sm text-destructive mt-2">
                {error}
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}