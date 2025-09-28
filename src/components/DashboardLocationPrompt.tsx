"use client"

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { LocationPermission } from './LocationPermission'
import { toast } from 'sonner'

export function DashboardLocationPrompt() {
  const { data: session } = useSession()
  const [showPrompt, setShowPrompt] = useState(false)

  useEffect(() => {
    // Check if user has location data
    const checkUserLocation = async () => {
      if (!session?.user?.id) return

      try {
        const response = await fetch('/api/user/profile')
        if (response.ok) {
          const userData = await response.json()
          // Show prompt if user doesn't have location data
          if (!userData.latitude || !userData.longitude) {
            setShowPrompt(true)
          }
        }
      } catch (error) {
        console.error('Failed to check user location:', error)
      }
    }

    checkUserLocation()
  }, [session])

  const handleLocationCaptured = async (latitude: number, longitude: number) => {
    try {
      const response = await fetch('/api/user/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude, longitude }),
      })

      if (response.ok) {
        toast.success('Location updated successfully')
        setShowPrompt(false)
      } else {
        toast.error('Failed to update location')
      }
    } catch (error) {
      toast.error('Failed to update location')
    }
  }

  const handleSkip = () => {
    setShowPrompt(false)
    // Store in localStorage to not show again for this session
    localStorage.setItem('locationPromptSkipped', 'true')
  }

  if (!showPrompt) return null

  return (
    <div className="mb-6">
      <LocationPermission
        onLocationCaptured={handleLocationCaptured}
        onSkip={handleSkip}
        showSkipOption={true}
      />
    </div>
  )
}