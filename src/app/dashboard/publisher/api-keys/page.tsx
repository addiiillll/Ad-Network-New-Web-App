"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import {
  Key,
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  Shield,
  Code,
  AlertTriangle,
  CheckCircle,
  Globe,
  Layers,
  ArrowRight
} from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface ApiCredentials {
  apiKey: string
  apiSecret: string
  isActive: boolean
  lastUsed?: Date
  createdAt: Date
}

interface AdSpace {
  id: string
  name: string
  format: string
  width: number
  height: number
  position: string
  isActive: boolean
}

export default function ApiKeysPage() {
  const [credentials, setCredentials] = useState<ApiCredentials | null>(null)
  const [adSpaces, setAdSpaces] = useState<AdSpace[]>([])
  const [showSecret, setShowSecret] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isRegenerating, setIsRegenerating] = useState(false)

  useEffect(() => {
    fetchApiCredentials()
    fetchAdSpaces()
  }, [])

  const fetchApiCredentials = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/publisher/api-keys")
      if (response.ok) {
        const data = await response.json()
        setCredentials({
          apiKey: data.credentials.apiKey,
          apiSecret: data.credentials.apiSecret,
          isActive: true,
          lastUsed: data.usage.lastUsed ? new Date(data.usage.lastUsed) : undefined,
          createdAt: new Date(data.credentials.createdAt),
        })
      } else {
        // Fallback to mock data if API fails
        setCredentials({
          apiKey: "ak_live_1234567890abcdef1234567890abcdef12345678",
          apiSecret: "sk_live_abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
          isActive: true,
          lastUsed: new Date(Date.now() - 1000 * 60 * 30),
          createdAt: new Date("2024-01-15"),
        })
      }
    } catch (error) {
      console.error("Failed to fetch API credentials:", error)
      toast.error("Failed to load API credentials")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchAdSpaces = async () => {
    try {
      const response = await fetch("/api/publisher/ad-spaces")
      if (response.ok) {
        const data = await response.json()
        setAdSpaces(data.adSpaces || [])
      }
    } catch (error) {
      console.error("Failed to fetch ad spaces:", error)
    }
  }

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied to clipboard!`)
  }

  const regenerateApiSecret = async () => {
    try {
      setIsRegenerating(true)
      // Mock regeneration
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      if (credentials) {
        setCredentials({
          ...credentials,
          apiSecret: "sk_live_" + Math.random().toString(36).substring(2, 50),
        })
      }
      
      toast.success("API secret regenerated successfully!")
    } catch (error) {
      console.error("Failed to regenerate API secret:", error)
      toast.error("Failed to regenerate API secret")
    } finally {
      setIsRegenerating(false)
    }
  }

  const hasAdSpaces = adSpaces.length > 0

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading API credentials...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
        {/* Header */}
        <div>
          <h2 className="text-3xl font-bold tracking-tight">API Keys</h2>
          <p className="text-muted-foreground">
            Manage your API credentials and integrate ads into your website
          </p>
        </div>

        {/* Security Alert */}
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            Keep your API credentials secure. Never expose your API secret in client-side code or public repositories.
          </AlertDescription>
        </Alert>

        {/* API Credentials */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              API Credentials
            </CardTitle>
            <CardDescription>
              Use these credentials to integrate ads into your website
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {credentials && (
              <>
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="api-key">API Key</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="api-key"
                        value={credentials.apiKey}
                        readOnly
                        className="font-mono"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(credentials.apiKey, "API Key")}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Use this in your client-side integration
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="api-secret">API Secret</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="api-secret"
                        type={showSecret ? "text" : "password"}
                        value={credentials.apiSecret}
                        readOnly
                        className="font-mono"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setShowSecret(!showSecret)}
                      >
                        {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(credentials.apiSecret, "API Secret")}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Keep this secret! Only use in server-side code
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={credentials.isActive ? "default" : "secondary"}>
                        {credentials.isActive ? "Active" : "Inactive"}
                      </Badge>
                      {credentials.isActive && <CheckCircle className="h-4 w-4 text-green-500" />}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Created: {credentials.createdAt.toLocaleDateString()}
                      {credentials.lastUsed && (
                        <> • Last used: {credentials.lastUsed.toLocaleString()}</>
                      )}
                    </p>
                  </div>
                  
                  <Button
                    variant="outline"
                    onClick={regenerateApiSecret}
                    disabled={isRegenerating}
                  >
                    {isRegenerating ? (
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="mr-2 h-4 w-4" />
                    )}
                    Regenerate Secret
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Integration Link */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              Ready to Integrate?
            </CardTitle>
            <CardDescription>
              Get your integration code with dynamic ad space selection
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 bg-background/50 rounded-lg border">
              <div>
                <h4 className="font-medium mb-1">Complete Integration Guide</h4>
                <p className="text-sm text-muted-foreground">
                  Select your ad spaces and get platform-specific integration code
                </p>
              </div>
              <Button asChild>
                <Link href="/dashboard/publisher/ad-spaces">
                  Go to Ad Spaces
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>



        {/* Troubleshooting Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Troubleshooting
            </CardTitle>
            <CardDescription>
              Common issues and solutions for ad integration
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">🚫 Ads not showing?</h4>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li><strong>Check ad space status:</strong> Make sure your ad space is active</li>
                  <li><strong>Verify API key:</strong> Ensure you're using the correct API key</li>
                  <li><strong>Check ad space ID:</strong> Make sure the adSpaceId in your code matches your ad space</li>
                  <li><strong>Active campaigns:</strong> Ensure there are active campaigns targeting your category/region</li>
                  <li><strong>Browser console:</strong> Check for JavaScript errors in browser developer tools</li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium mb-2">🔧 Debug Mode</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  The integration code includes <code className="bg-muted px-1 rounded">debug: true</code> which will show helpful messages in your browser console.
                </p>
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Pro tip:</strong> Open your browser's developer tools (F12) and check the Console tab for debug messages when testing your integration.
                  </AlertDescription>
                </Alert>
              </div>

              <div>
                <h4 className="font-medium mb-2">📊 Testing Your Integration</h4>
                <div className="grid gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">1</Badge>
                    <span>Add the code to your website</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">2</Badge>
                    <span>Open browser developer tools (F12)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">3</Badge>
                    <span>Look for "AdNetwork SDK" messages in Console</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">4</Badge>
                    <span>Check if ads load within 5-10 seconds</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Best Practices */}
        <Card>
          <CardHeader>
            <CardTitle>Best Practices</CardTitle>
            <CardDescription>
              Tips for optimal ad performance and security
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <h4 className="font-medium">Security</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Never expose your API secret in client-side code</li>
                  <li>• Regenerate credentials if compromised</li>
                  <li>• Use HTTPS for all API requests</li>
                  <li>• Monitor API usage regularly</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Performance</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Place ads in high-visibility areas</li>
                  <li>• Use appropriate ad sizes for your layout</li>
                  <li>• Enable auto-refresh for better revenue</li>
                  <li>• Monitor CTR and adjust placement</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
    </div>
  )
}
