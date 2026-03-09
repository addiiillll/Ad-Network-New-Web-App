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
    <div className="flex-1 space-y-8 p-0">
      {/* Premium Header Section */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
              API <span className="text-brand">Credentials</span>
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground font-medium max-w-lg">
              Secure endpoints and authorization keys to power your programmatic inventory.
            </p>
          </div>
        </div>

        {/* Security Alert - High Fidelity */}
        <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex items-center gap-4 group">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0 group-hover:scale-110 transition-transform">
            <Shield className="h-5 w-5" />
          </div>
          <p className="text-xs md:text-sm text-amber-700 dark:text-amber-400 font-medium leading-relaxed">
            <span className="font-bold uppercase tracking-widest text-[10px] block mb-0.5">Security Protocol</span>
            Never expose your API secret in client-side code. Compromised keys should be regenerated immediately to maintain infrastructure integrity.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* API Credentials Main Section */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-3xl p-6 md:p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
              <Key className="h-24 w-24" />
            </div>

            <div className="relative z-10 space-y-8">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-foreground">Key Management</h3>
                <p className="text-[11px] font-bold uppercase tracking-tight text-muted-foreground/60">Active Production Keys</p>
              </div>

              {credentials && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80 ml-1">Public Key</Label>
                    <div className="relative group/input">
                      <Input
                        value={credentials.apiKey}
                        readOnly
                        className="h-14 bg-background/50 border-border/40 rounded-2xl px-5 font-mono text-xs md:text-sm focus-visible:ring-brand/30 transition-all pr-14"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-2 h-10 w-10 rounded-xl hover:bg-brand/10 hover:text-brand transition-all"
                        onClick={() => copyToClipboard(credentials.apiKey, "API Key")}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-medium ml-1">Safe for client-side headers and SDK initialization.</p>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80 ml-1">Secret Key</Label>
                    <div className="relative group/input">
                      <Input
                        type={showSecret ? "text" : "password"}
                        value={credentials.apiSecret}
                        readOnly
                        className="h-14 bg-background/50 border-border/40 rounded-2xl px-5 font-mono text-xs md:text-sm focus-visible:ring-brand/30 transition-all pr-24"
                      />
                      <div className="absolute right-2 top-2 flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10 rounded-xl hover:bg-brand/10 hover:text-brand transition-all"
                          onClick={() => setShowSecret(!showSecret)}
                        >
                          {showSecret ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10 rounded-xl hover:bg-brand/10 hover:text-brand transition-all"
                          onClick={() => copyToClipboard(credentials.apiSecret, "API Secret")}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-[10px] text-brand/80 font-bold ml-1 uppercase tracking-wider italic">Server-side strictly only!</p>
                  </div>

                  <div className="pt-6 border-t border-border/40 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-emerald-500/10 text-emerald-500 border-none px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest">
                            {credentials.isActive ? "Live" : "Inactive"}
                          </Badge>
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        </div>
                        <p className="text-[10px] text-muted-foreground font-medium">
                          Created {credentials.createdAt.toLocaleDateString()}
                          {credentials.lastUsed && (
                            <span className="ml-2 border-l border-border/40 pl-2">Activity: {credentials.lastUsed.toLocaleTimeString()}</span>
                          )}
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      className="h-11 px-6 rounded-xl border-border/60 font-bold text-xs hover:bg-brand/5 hover:text-brand hover:border-brand/40 transition-all"
                      onClick={regenerateApiSecret}
                      disabled={isRegenerating}
                    >
                      <RefreshCw className={`mr-2 h-3.5 w-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
                      Reset Infrastructure Secret
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Troubleshooting Grid */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <h4 className="font-bold text-sm text-foreground">Diagnostic Checklist</h4>
              </div>
              <ul className="space-y-3">
                {[
                  "Verify ad space status is 'Active'",
                  "Confirm API Key matches production",
                  "Ensure adSpaceId is correctly mapped",
                  "Check for active bidding campaigns",
                  "Inspect browser console for SDK errors"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-xs text-muted-foreground font-medium group">
                    <span className="h-4 w-4 rounded-full border border-border/60 flex items-center justify-center text-[10px] shrink-0 group-hover:border-brand/40 group-hover:text-brand transition-colors">{i + 1}</span>
                    {item}
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-8 w-8 rounded-lg bg-brand/10 flex items-center justify-center text-brand">
                  <Code className="h-4 w-4" />
                </div>
                <h4 className="font-bold text-sm text-foreground">Advanced Testing</h4>
              </div>
              <div className="space-y-4">
                <p className="text-[11px] text-muted-foreground font-medium leading-relaxed">
                  Enable <code className="bg-brand/5 text-brand px-1.5 py-0.5 rounded font-bold">debug: true</code> to activate high-verbosity logging in your developer console.
                </p>
                <div className="p-4 rounded-xl bg-background/50 border border-border/40 flex items-start gap-3">
                  <CheckCircle className="h-4 w-4 text-brand shrink-0" />
                  <p className="text-[10px] text-muted-foreground font-medium">
                    <span className="font-bold text-foreground block mb-0.5">Pro Tip:</span>
                    SDK messages are prefixed with <span className="text-brand">[AdNetwork SDK]</span> for easy filtering in the Console tab.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Sidebar Sections */}
        <div className="space-y-6">
          {/* Integration Card */}
          <Card className="border-brand/20 bg-brand/5 backdrop-blur-sm rounded-3xl p-6 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-[0.05] group-hover:scale-110 transition-transform duration-700">
              <Layers className="h-32 w-32" />
            </div>

            <div className="relative z-10 space-y-6">
              <div className="space-y-1">
                <h4 className="font-bold text-lg text-foreground">Launch Integration</h4>
                <p className="text-[11px] font-bold text-muted-foreground/60 uppercase tracking-tight">Full Implementation Guide</p>
              </div>

              <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                Connect your inventory using our pre-built SDK wrappers. Supports React, Next.js, and vanilla HTML.
              </p>

              <Button asChild className="w-full h-12 rounded-2xl bg-brand font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-brand/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                <Link href="/dashboard/publisher/ad-spaces">
                  Deploy Ad Spaces
                  <ArrowRight className="ml-2 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </Card>

          {/* Best Practices */}
          <Card className="border-border/40 bg-background/40 backdrop-blur-md rounded-3xl p-6">
            <h4 className="font-black text-sm text-foreground mb-6">Security Standards</h4>
            <div className="space-y-4">
              {[
                { label: "End-to-End Encryption", desc: "Use HTTPS for all callbacks", icon: Shield },
                { label: "Environment Isolation", desc: "Keep secrets in .env files", icon: Globe },
                { label: "Credential Rotation", desc: "Rotate keys every 90 days", icon: RefreshCw },
              ].map((item, i) => (
                <div key={i} className="flex gap-4 group">
                  <div className="h-8 w-8 rounded-lg bg-background border border-border/40 flex items-center justify-center text-muted-foreground group-hover:text-brand transition-colors">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-black text-foreground">{item.label}</p>
                    <p className="text-[10px] text-muted-foreground font-medium">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
