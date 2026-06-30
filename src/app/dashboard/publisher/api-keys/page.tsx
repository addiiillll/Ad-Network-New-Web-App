"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Loader } from "@/components/ui/loader"
import {
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  Shield,
  Globe,
  ArrowRight,
} from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

import { cn } from "@/lib/utils"

interface ApiCredentials {
  apiKey: string
  apiSecret: string
  isActive: boolean
  lastUsed?: Date
  createdAt: Date
}

const inputClass =
  "h-12 rounded-xl border-border bg-background/40 px-4 font-mono text-xs backdrop-blur md:text-sm"

const troubleshooting = [
  "Confirm the ad space status is Active",
  "Check the API key matches your production key",
  "Ensure the adSpaceId is mapped correctly",
  "Verify there are active bidding campaigns",
  "Inspect the browser console for SDK errors",
]

const bestPractices = [
  { label: "Use HTTPS everywhere", desc: "Encrypt all callbacks and requests", icon: Shield },
  { label: "Keep secrets server-side", desc: "Store keys in environment variables", icon: Globe },
  { label: "Rotate regularly", desc: "Regenerate your secret every 90 days", icon: RefreshCw },
]

export default function ApiKeysPage() {
  const [credentials, setCredentials] = useState<ApiCredentials | null>(null)
  const [showSecret, setShowSecret] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isRegenerating, setIsRegenerating] = useState(false)

  useEffect(() => {
    fetchApiCredentials()
  }, [])

  const fetchApiCredentials = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/publisher/api-keys")
      if (!response.ok) throw new Error("Failed to load API credentials")
      const data = await response.json()
      setCredentials({
        apiKey: data.credentials.apiKey,
        apiSecret: data.credentials.apiSecret,
        isActive: true,
        lastUsed: data.usage.lastUsed ? new Date(data.usage.lastUsed) : undefined,
        createdAt: new Date(data.credentials.createdAt),
      })
    } catch (error) {
      console.error("Failed to fetch API credentials:", error)
      toast.error("Failed to load API credentials")
      setCredentials(null)
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied to clipboard`)
  }

  const regenerateApiSecret = async () => {
    try {
      setIsRegenerating(true)
      const response = await fetch("/api/publisher/api-keys", { method: "POST" })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to regenerate API secret")
      setCredentials((prev) =>
        prev
          ? {
              ...prev,
              apiKey: data.credentials.apiKey,
              apiSecret: data.credentials.apiSecret,
              createdAt: new Date(data.credentials.createdAt),
            }
          : prev
      )
      toast.success("API credentials regenerated")
    } catch (error: any) {
      console.error("Failed to regenerate API secret:", error)
      toast.error(error.message || "Failed to regenerate API secret")
    } finally {
      setIsRegenerating(false)
    }
  }

  if (isLoading) {
    return <Loader label="Loading API credentials" fullscreen />
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <span className="eyebrow">Publisher · API keys</span>
        <h1 className="mt-2.5 font-display text-3xl font-medium tracking-tight text-primary-text md:text-4xl">
          API keys
        </h1>
        <p className="mt-1.5 text-sm text-secondary-text">
          Credentials that power your programmatic inventory.
        </p>
      </div>

      {/* Security note */}
      <div className="flex items-start gap-3.5 rounded-2xl border border-warning/30 bg-warning/[0.06] p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-warning/30 bg-warning/10 text-warning">
          <Shield className="size-[18px]" />
        </span>
        <p className="text-sm leading-6 text-secondary-text">
          <span className="font-medium text-primary-text">Keep your secret private.</span> Never expose the API
          secret in client-side code. If a key is compromised, regenerate it immediately.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Key management */}
          <section className="rounded-2xl border border-border bg-surface p-6 md:p-8">
            <h2 className="font-display text-lg font-medium text-primary-text">Production keys</h2>

            {credentials ? (
              <div className="mt-6 space-y-6">
                {/* Public key */}
                <div>
                  <Label className="text-sm font-medium text-primary-text">Public key</Label>
                  <div className="relative mt-2">
                    <Input value={credentials.apiKey} readOnly className={cn(inputClass, "pr-12")} />
                    <button
                      type="button"
                      onClick={() => copyToClipboard(credentials.apiKey, "API key")}
                      className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted-text transition-colors hover:text-brand"
                      aria-label="Copy API key"
                    >
                      <Copy className="size-4" />
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs text-muted-text">Safe for client-side headers and SDK initialization.</p>
                </div>

                {/* Secret key */}
                <div>
                  <Label className="text-sm font-medium text-primary-text">Secret key</Label>
                  <div className="relative mt-2">
                    <Input
                      type={showSecret ? "text" : "password"}
                      value={credentials.apiSecret}
                      readOnly
                      className={cn(inputClass, "pr-20")}
                    />
                    <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 gap-0.5">
                      <button
                        type="button"
                        onClick={() => setShowSecret((s) => !s)}
                        className="grid size-9 place-items-center rounded-lg text-muted-text transition-colors hover:text-brand"
                        aria-label={showSecret ? "Hide secret" : "Show secret"}
                      >
                        {showSecret ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(credentials.apiSecret, "API secret")}
                        className="grid size-9 place-items-center rounded-lg text-muted-text transition-colors hover:text-brand"
                        aria-label="Copy API secret"
                      >
                        <Copy className="size-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-brand">Server-side only — never ship this to the browser.</p>
                </div>

                {/* Meta + regenerate */}
                <div className="flex flex-col gap-5 border-t border-border pt-6 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-[11px] font-medium text-brand">
                      {credentials.isActive ? "Live" : "Inactive"}
                    </span>
                    <p className="text-xs text-muted-text">
                      Created {credentials.createdAt.toLocaleDateString()}
                      {credentials.lastUsed ? ` · Last used ${credentials.lastUsed.toLocaleTimeString()}` : ""}
                    </p>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        disabled={isRegenerating}
                        className="h-11 rounded-full border-border px-5 text-sm font-medium"
                      >
                        <RefreshCw className={cn("size-4", isRegenerating && "animate-spin")} />
                        Regenerate keys
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-2xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Regenerate API keys?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This issues a new public key and secret immediately. Your current credentials stop
                          working right away — any live integrations must be updated.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={regenerateApiSecret} className="rounded-full">
                          Regenerate
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ) : null}
          </section>

          {/* Helpers */}
          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-2xl border border-border bg-surface p-6">
              <span className="eyebrow">Not seeing ads?</span>
              <ul className="mt-5 space-y-3.5">
                {troubleshooting.map((item, i) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-secondary-text">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-border font-mono text-[10px] text-muted-text">
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-border bg-surface p-6">
              <span className="eyebrow">Testing</span>
              <p className="mt-5 text-sm leading-6 text-secondary-text">
                Pass{" "}
                <code className="rounded-md bg-surface-secondary px-1.5 py-0.5 font-mono text-xs text-brand">
                  debug: true
                </code>{" "}
                to enable verbose logging in your console.
              </p>
              <div className="mt-4 rounded-xl border border-border bg-surface-secondary/40 p-4">
                <p className="text-xs leading-6 text-secondary-text">
                  SDK messages are prefixed with{" "}
                  <span className="font-mono text-brand">[AdNet SDK]</span> so you can filter the console easily.
                </p>
              </div>
            </section>
          </div>
        </div>

        {/* Side */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-surface p-6">
            <span className="eyebrow">Get started</span>
            <h3 className="mt-3 font-display text-lg font-medium text-primary-text">Connect your inventory</h3>
            <p className="mt-2 text-sm leading-6 text-secondary-text">
              Use our SDK to place ad units. Works with React, Next.js, and plain HTML.
            </p>
            <Button asChild className="mt-5 h-11 w-full rounded-full text-sm font-semibold">
              <Link href="/dashboard/publisher/ad-spaces">
                Set up ad spaces
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-6">
            <span className="eyebrow">Best practices</span>
            <div className="mt-5 space-y-4">
              {bestPractices.map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.label} className="flex gap-3.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-text">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-primary-text">{item.label}</p>
                      <p className="mt-0.5 text-xs text-muted-text">{item.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
