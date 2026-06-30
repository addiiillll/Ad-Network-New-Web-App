"use client"

import { useState, useEffect } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

interface LocationData {
  countries: Array<{ id: string; name: string; code: string }>
  states: Array<{ id: string; name: string; countryId: string }>
  cities: Array<{ id: string; name: string; stateId: string; pincode?: string }>
}

interface LocationSelectorProps {
  value: {
    countryId?: string
    stateId?: string
    cityId?: string
    pincode?: string
  }
  onChange: (location: {
    countryId?: string
    stateId?: string
    cityId?: string
    pincode?: string
  }) => void
  disabled?: boolean
}

export function LocationSelector({ value, onChange, disabled }: LocationSelectorProps) {
  const [data, setData] = useState<LocationData>({ countries: [], states: [], cities: [] })
  const [loading, setLoading] = useState({ countries: false, states: false, cities: false })

  useEffect(() => {
    fetchCountries()
  }, [])

  useEffect(() => {
    if (value.countryId) {
      fetchStates(value.countryId)
    } else {
      setData(prev => ({ ...prev, states: [], cities: [] }))
    }
  }, [value.countryId])

  useEffect(() => {
    if (value.stateId) {
      fetchCities(value.stateId)
    } else {
      setData(prev => ({ ...prev, cities: [] }))
    }
  }, [value.stateId])

  const fetchCountries = async () => {
    setLoading(prev => ({ ...prev, countries: true }))
    try {
      const response = await fetch('/api/locations/countries?limit=250')
      if (response.ok) {
        const data = await response.json()
        setData(prev => ({ ...prev, countries: data.countries || [] }))
      }
    } catch (error) {
      console.error('Failed to fetch countries:', error)
    } finally {
      setLoading(prev => ({ ...prev, countries: false }))
    }
  }

  const fetchStates = async (countryId: string) => {
    setLoading(prev => ({ ...prev, states: true }))
    try {
      const response = await fetch(`/api/locations/states?countryId=${countryId}&limit=100`)
      if (response.ok) {
        const data = await response.json()
        setData(prev => ({ ...prev, states: data.states || [], cities: [] }))
      }
    } catch (error) {
      console.error('Failed to fetch states:', error)
    } finally {
      setLoading(prev => ({ ...prev, states: false }))
    }
  }

  const fetchCities = async (stateId: string) => {
    setLoading(prev => ({ ...prev, cities: true }))
    try {
      const response = await fetch(`/api/locations/cities?stateId=${stateId}&limit=500`)
      if (response.ok) {
        const data = await response.json()
        setData(prev => ({ ...prev, cities: data.cities || [] }))
      }
    } catch (error) {
      console.error('Failed to fetch cities:', error)
    } finally {
      setLoading(prev => ({ ...prev, cities: false }))
    }
  }

  const handleCountryChange = (countryId: string) => {
    onChange({ countryId, stateId: undefined, cityId: undefined, pincode: undefined })
  }

  const handleStateChange = (stateId: string) => {
    onChange({ ...value, stateId, cityId: undefined, pincode: undefined })
  }

  const handleCityChange = (cityId: string) => {
    const city = data.cities.find(c => c.id === cityId)
    onChange({ ...value, cityId, pincode: city?.pincode || value.pincode })
  }

  const handlePincodeChange = (pincode: string) => {
    onChange({ ...value, pincode })
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="country" className="text-sm font-medium text-primary-text">Country *</Label>
        <Select
          value={value.countryId || ''}
          onValueChange={handleCountryChange}
          disabled={disabled || loading.countries}
        >
          <SelectTrigger className="h-12 rounded-xl border-border/70 bg-background/40 text-sm backdrop-blur">
            <SelectValue placeholder={loading.countries ? "Loading..." : "Select country"} />
          </SelectTrigger>
          <SelectContent>
            {data.countries.map((country) => (
              <SelectItem key={country.id} value={country.id}>
                {country.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="state" className="text-sm font-medium text-primary-text">State/Province *</Label>
        <Select
          value={value.stateId || ''}
          onValueChange={handleStateChange}
          disabled={disabled || loading.states || !value.countryId}
        >
          <SelectTrigger className="h-12 rounded-xl border-border/70 bg-background/40 text-sm backdrop-blur">
            <SelectValue placeholder={loading.states ? "Loading..." : "Select state"} />
          </SelectTrigger>
          <SelectContent>
            {data.states.map((state) => (
              <SelectItem key={state.id} value={state.id}>
                {state.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="city" className="text-sm font-medium text-primary-text">City *</Label>
        <Select
          value={value.cityId || ''}
          onValueChange={handleCityChange}
          disabled={disabled || loading.cities || !value.stateId}
        >
          <SelectTrigger className="h-12 rounded-xl border-border/70 bg-background/40 text-sm backdrop-blur">
            <SelectValue placeholder={loading.cities ? "Loading..." : "Select city"} />
          </SelectTrigger>
          <SelectContent>
            {data.cities.map((city) => (
              <SelectItem key={city.id} value={city.id}>
                {city.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="pincode" className="text-sm font-medium text-primary-text">Pincode/ZIP</Label>
        <Input
          id="pincode"
          placeholder="Enter pincode"
          value={value.pincode || ''}
          onChange={(e) => handlePincodeChange(e.target.value)}
          disabled={disabled}
          className="h-12 rounded-xl border-border/70 bg-background/40 text-sm backdrop-blur"
        />
      </div>
    </div>
  )
}