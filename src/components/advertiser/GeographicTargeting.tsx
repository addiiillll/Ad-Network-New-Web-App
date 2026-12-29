"use client"

import { useState, useEffect } from 'react'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { X, MapPin, Globe, Map as MapIcon, Building, Navigation } from 'lucide-react'

interface GeographicTargetingProps {
  value: {
    geoTargetingType: string
    targetCountries: string[]
    targetStates: string[]
    targetCities: string[]
    targetPincodes: string[]
  }
  onChange: (value: {
    geoTargetingType: string
    targetCountries: string[]
    targetStates: string[]
    targetCities: string[]
    targetPincodes: string[]
  }) => void
}

interface LocationData {
  countries: Array<{ id: string; name: string; code: string }>
  states: Array<{ id: string; name: string; country: { id: string } }>
  cities: Array<{ id: string; name: string; label: string; state: { id: string } }>
}

type CountryOption = LocationData['countries'][number]
type StateOption = LocationData['states'][number]
type CityOption = LocationData['cities'][number]

export function GeographicTargeting({ value, onChange }: GeographicTargetingProps) {
  const [data, setData] = useState<LocationData>({ countries: [], states: [], cities: [] })
  const [loading, setLoading] = useState({ countries: false, states: false, cities: false })
  const [selectedCountry, setSelectedCountry] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [pincodeInput, setPincodeInput] = useState('')
  const [pincodeError, setPincodeError] = useState('')
  const [checkingPincode, setCheckingPincode] = useState(false)

  // Every place loaded so far is kept, so chosen ones keep their names when
  // another country or state is opened. The lists show only the open one.
  const states = data.states.filter(state => state.country.id === selectedCountry).sort(byName)
  const cities = data.cities.filter(city => city.state.id === selectedState).sort(byName)

  useEffect(() => {
    fetchCountries()
  }, [])

  useEffect(() => {
    hydrateSelectedLocations()
  }, [value.targetCountries, value.targetStates, value.targetCities])

  useEffect(() => {
    if (selectedCountry) {
      fetchStates(selectedCountry)
    }
  }, [selectedCountry])

  useEffect(() => {
    if (selectedState) {
      fetchCities(selectedState)
    }
  }, [selectedState])

  const fetchCountries = async () => {
    setLoading(prev => ({ ...prev, countries: true }))
    try {
      const response = await fetch('/api/locations/countries?limit=250')
      if (response.ok) {
        const result = await response.json()
        setData(prev => ({ ...prev, countries: mergeById(prev.countries, result.countries || []).sort(byName) }))
      }
    } catch (error) {
      console.error('Failed to fetch countries:', error)
    } finally {
      setLoading(prev => ({ ...prev, countries: false }))
    }
  }

  const hydrateSelectedLocations = async () => {
    const countryIds = value.targetCountries.filter(id => !data.countries.some(country => country.id === id))
    const stateIds = value.targetStates.filter(id => !data.states.some(state => state.id === id))
    const cityIds = value.targetCities.filter(id => !data.cities.some(city => city.id === id))

    try {
      const [countryResult, stateResult, cityResult] = await Promise.all([
        countryIds.length ? fetch(`/api/locations/countries?ids=${countryIds.join(',')}&limit=100`).then(response => response.ok ? response.json() as Promise<{ countries: CountryOption[] }> : null) : null,
        stateIds.length ? fetch(`/api/locations/states?ids=${stateIds.join(',')}&limit=100`).then(response => response.ok ? response.json() as Promise<{ states: StateOption[] }> : null) : null,
        cityIds.length ? fetch(`/api/locations/cities?ids=${cityIds.join(',')}&limit=100`).then(response => response.ok ? response.json() as Promise<{ cities: CityOption[] }> : null) : null,
      ])

      setData(prev => ({
        countries: mergeById(prev.countries, countryResult?.countries || []),
        states: mergeById(prev.states, stateResult?.states || []),
        cities: mergeById(prev.cities, cityResult?.cities || []),
      }))
    } catch (error) {
      console.error('Failed to hydrate selected locations:', error)
    }
  }

  const fetchStates = async (countryId: string) => {
    setLoading(prev => ({ ...prev, states: true }))
    try {
      const response = await fetch(`/api/locations/states?countryId=${countryId}&limit=100`)
      if (response.ok) {
        const result = await response.json()
        setData(prev => ({ ...prev, states: mergeById(prev.states, result.states || []) }))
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
      const response = await fetch(`/api/locations/cities?stateId=${stateId}&limit=100`)
      if (response.ok) {
        const result = await response.json()
        setData(prev => ({ ...prev, cities: mergeById(prev.cities, result.cities || []) }))
      }
    } catch (error) {
      console.error('Failed to fetch cities:', error)
    } finally {
      setLoading(prev => ({ ...prev, cities: false }))
    }
  }

  const handleTargetingTypeChange = (type: string) => {
    onChange({
      geoTargetingType: type,
      targetCountries: type === 'GLOBAL' ? [] : value.targetCountries,
      targetStates: type === 'GLOBAL' || type === 'COUNTRY' ? [] : value.targetStates,
      targetCities: type === 'GLOBAL' || type === 'COUNTRY' || type === 'STATE' ? [] : value.targetCities,
      targetPincodes: type === 'PINCODE' ? value.targetPincodes : []
    })
  }

  const addCountry = (countryId: string) => {
    if (!value.targetCountries.includes(countryId)) {
      onChange({
        ...value,
        targetCountries: [...value.targetCountries, countryId]
      })
    }
    setSelectedCountry('')
  }

  const removeCountry = (countryId: string) => {
    onChange({
      ...value,
      targetCountries: value.targetCountries.filter(id => id !== countryId)
    })
  }

  const addState = (stateId: string) => {
    if (!value.targetStates.includes(stateId)) {
      onChange({
        ...value,
        targetStates: [...value.targetStates, stateId]
      })
    }
    setSelectedState('')
  }

  const removeState = (stateId: string) => {
    onChange({
      ...value,
      targetStates: value.targetStates.filter(id => id !== stateId)
    })
  }

  const addCity = (cityId: string) => {
    if (!value.targetCities.includes(cityId)) {
      onChange({
        ...value,
        targetCities: [...value.targetCities, cityId]
      })
    }
  }

  const removeCity = (cityId: string) => {
    onChange({
      ...value,
      targetCities: value.targetCities.filter(id => id !== cityId)
    })
  }

  const openCountry = (countryId: string) => {
    setSelectedCountry(countryId)
    setSelectedState('')
  }

  const addPincode = async () => {
    const pincode = pincodeInput.trim()
    if (!pincode || checkingPincode) return
    if (value.targetPincodes.includes(pincode)) {
      setPincodeInput('')
      return
    }

    setCheckingPincode(true)
    setPincodeError('')
    try {
      const response = await fetch(`/api/locations/pincodes?pincode=${encodeURIComponent(pincode)}&limit=1`)
      if (!response.ok) throw new Error()
      const result = await response.json()
      if (!result.postalCodes?.length) {
        setPincodeError(`${pincode} is not an Indian pincode we know. Check the number and try again.`)
        return
      }
      onChange({ ...value, targetPincodes: [...value.targetPincodes, pincode] })
      setPincodeInput('')
    } catch {
      setPincodeError('We could not check that pincode. Please try again.')
    } finally {
      setCheckingPincode(false)
    }
  }

  const removePincode = (pincode: string) => {
    onChange({
      ...value,
      targetPincodes: value.targetPincodes.filter(p => p !== pincode)
    })
  }

  const getCountryName = (countryId: string) => {
    return data.countries.find(c => c.id === countryId)?.name || countryId
  }

  const getStateName = (stateId: string) => {
    return data.states.find(s => s.id === stateId)?.name || stateId
  }

  const getCityName = (cityId: string) => {
    return data.cities.find(c => c.id === cityId)?.name || cityId
  }

  return (
    <div className="space-y-6">
        <div className="space-y-4">
          <p className="text-sm font-medium text-primary-text">Where your ads can appear</p>
          <RadioGroup
            value={value.geoTargetingType}
            onValueChange={handleTargetingTypeChange}
            className="flex flex-wrap gap-2"
          >
            <div className="flex items-center gap-2 min-h-11 rounded-lg border border-border bg-surface-secondary/40 px-3">
              <RadioGroupItem value="GLOBAL" id="global" />
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                <Label htmlFor="global">Worldwide</Label>
              </div>
            </div>
            <div className="flex items-center gap-2 min-h-11 rounded-lg border border-border bg-surface-secondary/40 px-3">
              <RadioGroupItem value="COUNTRY" id="country" />
              <div className="flex items-center gap-2">
                <MapIcon className="h-4 w-4" />
                <Label htmlFor="country">Country</Label>
              </div>
            </div>
            <div className="flex items-center gap-2 min-h-11 rounded-lg border border-border bg-surface-secondary/40 px-3">
              <RadioGroupItem value="STATE" id="state" />
              <div className="flex items-center gap-2">
                <Building className="h-4 w-4" />
                <Label htmlFor="state">State</Label>
              </div>
            </div>
            <div className="flex items-center gap-2 min-h-11 rounded-lg border border-border bg-surface-secondary/40 px-3">
              <RadioGroupItem value="CITY" id="city" />
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <Label htmlFor="city">City</Label>
              </div>
            </div>
            <div className="flex items-center gap-2 min-h-11 rounded-lg border border-border bg-surface-secondary/40 px-3">
              <RadioGroupItem value="PINCODE" id="pincode" />
              <div className="flex items-center gap-2">
                <Navigation className="h-4 w-4" />
                <Label htmlFor="pincode">Pincode</Label>
              </div>
            </div>
          </RadioGroup>
        </div>

        {value.geoTargetingType === 'COUNTRY' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <Select value={selectedCountry} onValueChange={openCountry}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select country to add" />
                </SelectTrigger>
                <SelectContent>
                  {data.countries
                    .filter(country => !value.targetCountries.includes(country.id))
                    .map(country => (
                      <SelectItem key={country.id} value={country.id}>
                        {country.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Button
                onClick={() => selectedCountry && addCountry(selectedCountry)}
                disabled={!selectedCountry}
                className="h-10 rounded-md px-5 text-sm font-semibold"
              >
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {value.targetCountries.map(countryId => (
                <Badge key={countryId} variant="secondary" className="flex items-center gap-1">
                  {getCountryName(countryId)}
                  <button
                    type="button"
                    aria-label={`Remove ${getCountryName(countryId)}`}
                    onClick={() => removeCountry(countryId)}
                    className="text-muted-text hover:text-danger"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        {value.geoTargetingType === 'STATE' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <Select value={selectedCountry} onValueChange={openCountry}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select country first" />
                </SelectTrigger>
                <SelectContent>
                  {data.countries.map(country => (
                    <SelectItem key={country.id} value={country.id}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select 
                value={selectedState} 
                onValueChange={setSelectedState}
                disabled={!selectedCountry}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select state to add" />
                </SelectTrigger>
                <SelectContent>
                  {states
                    .filter(state => !value.targetStates.includes(state.id))
                    .map(state => (
                      <SelectItem key={state.id} value={state.id}>
                        {state.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Button
                onClick={() => selectedState && addState(selectedState)}
                disabled={!selectedState}
                className="h-10 rounded-md px-5 text-sm font-semibold"
              >
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {value.targetStates.map(stateId => (
                <Badge key={stateId} variant="secondary" className="flex items-center gap-1">
                  {getStateName(stateId)}
                  <button
                    type="button"
                    aria-label={`Remove ${getStateName(stateId)}`}
                    onClick={() => removeState(stateId)}
                    className="text-muted-text hover:text-danger"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        {value.geoTargetingType === 'CITY' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <Select value={selectedCountry} onValueChange={openCountry}>
                <SelectTrigger>
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {data.countries.map(country => (
                    <SelectItem key={country.id} value={country.id}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select 
                value={selectedState} 
                onValueChange={setSelectedState}
                disabled={!selectedCountry}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {states.map(state => (
                    <SelectItem key={state.id} value={state.id}>
                      {state.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select 
                value="" 
                onValueChange={addCity}
                disabled={!selectedState}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select city to add" />
                </SelectTrigger>
                <SelectContent>
                  {cities
                    .filter(city => !value.targetCities.includes(city.id))
                    .map(city => (
                      <SelectItem key={city.id} value={city.id}>
                        {city.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-wrap gap-2">
              {value.targetCities.map(cityId => (
                <Badge key={cityId} variant="secondary" className="flex items-center gap-1">
                  {getCityName(cityId)}
                  <button
                    type="button"
                    aria-label={`Remove ${getCityName(cityId)}`}
                    onClick={() => removeCity(cityId)}
                    className="text-muted-text hover:text-danger"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        {value.geoTargetingType === 'PINCODE' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                aria-label="Indian pincode"
                aria-invalid={Boolean(pincodeError)}
                inputMode="numeric"
                placeholder="Indian pincode, e.g. 400050"
                value={pincodeInput}
                onChange={(e) => {
                  setPincodeInput(e.target.value)
                  setPincodeError('')
                }}
                onKeyDown={(e) => e.key === 'Enter' && addPincode()}
              />
              <Button onClick={addPincode} disabled={!pincodeInput.trim() || checkingPincode} className="h-10 rounded-md px-5 text-sm font-semibold">
                Add
              </Button>
            </div>
            {pincodeError ? <p role="alert" className="text-sm text-danger">{pincodeError}</p> : null}
            <div className="flex flex-wrap gap-2">
              {value.targetPincodes.map(pincode => (
                <Badge key={pincode} variant="secondary" className="flex items-center gap-1">
                  {pincode}
                  <button
                    type="button"
                    aria-label={`Remove ${pincode}`}
                    onClick={() => removePincode(pincode)}
                    className="text-muted-text hover:text-danger"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}
    </div>
  )
}

function byName(a: { name: string }, b: { name: string }) {
  return a.name.localeCompare(b.name)
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]) {
  if (!incoming.length) return current

  const items = new globalThis.Map(current.map(item => [item.id, item]))
  incoming.forEach(item => items.set(item.id, item))
  return Array.from(items.values())
}
