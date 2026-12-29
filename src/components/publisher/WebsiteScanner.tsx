'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, Scan, CheckCircle, AlertCircle } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

interface AdSpaceSuggestion {
  name: string
  format: string
  width: number
  height: number
  position: string
  confidence: number
  reasoning: string
}

interface ScanResult {
  success: boolean
  websiteInfo: {
    title: string
    description: string
    hasHeader: boolean
    hasSidebar: boolean
    hasFooter: boolean
    mobileResponsive: boolean
  }
  suggestions: AdSpaceSuggestion[]
  autoCreated: number
  createdAdSpaces: any[]
  message: string
}

export default function WebsiteScanner() {
  const [url, setUrl] = useState('')
  const [autoCreate, setAutoCreate] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [scanResult, setScanResult] = useState<ScanResult | null>(null)
  const [error, setError] = useState('')

  const handleScan = async () => {
    if (!url.trim()) {
      setError('Please enter a valid URL')
      return
    }

    setIsScanning(true)
    setError('')
    setScanResult(null)

    try {
      const response = await fetch('/api/publisher/scan-website', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), autoCreate })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Scan failed')
      }

      setScanResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scan failed')
    } finally {
      setIsScanning(false)
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-success/12 text-success'
    if (confidence >= 0.6) return 'bg-warning/12 text-warning'
    return 'bg-danger/12 text-danger'
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Scan className="h-5 w-5" />
          Website Scanner
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Enter page URL to scan (e.g., https://yoursite.com/page)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isScanning}
          />
          <Button onClick={handleScan} disabled={isScanning || !url.trim()}>
            {isScanning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Scan className="h-4 w-4" />
            )}
            {isScanning ? 'Scanning...' : 'Scan'}
          </Button>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="auto-create"
            checked={autoCreate}
            onCheckedChange={setAutoCreate}
            disabled={isScanning}
          />
          <Label htmlFor="auto-create">
            Auto-create high-confidence ad spaces (≥80%)
          </Label>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-danger/12 border border-danger/30 rounded-md">
            <AlertCircle className="h-4 w-4 text-danger" />
            <span className="text-danger">{error}</span>
          </div>
        )}

        {scanResult && (
          <div className="space-y-4">
            {scanResult.autoCreated > 0 && (
              <div className="flex items-center gap-2 p-3 bg-success/12 border border-success/30 rounded-md">
                <CheckCircle className="h-4 w-4 text-success" />
                <span className="text-success">
                  Created {scanResult.autoCreated} ad spaces automatically!
                </span>
              </div>
            )}

            <div>
              <h3 className="font-semibold mb-2">Website Info</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span>Title: {scanResult.websiteInfo.title}</span>
                <span>Mobile: {scanResult.websiteInfo.mobileResponsive ? 'Yes' : 'No'}</span>
                <span>Header: {scanResult.websiteInfo.hasHeader ? 'Yes' : 'No'}</span>
                <span>Sidebar: {scanResult.websiteInfo.hasSidebar ? 'Yes' : 'No'}</span>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">
                Ad Space Suggestions ({scanResult.suggestions.length})
              </h3>
              <div className="space-y-2">
                {scanResult.suggestions.map((suggestion, index) => (
                  <div key={index} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{suggestion.name}</h4>
                      <Badge className={getConfidenceColor(suggestion.confidence)}>
                        {Math.round(suggestion.confidence * 100)}% confidence
                      </Badge>
                    </div>
                    <div className="text-sm text-secondary-text space-y-1">
                      <div>Format: {suggestion.format} • Size: {suggestion.width}×{suggestion.height}</div>
                      <div>Position: {suggestion.position}</div>
                      <div className="italic">{suggestion.reasoning}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}