"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Copy, CheckCircle, AlertCircle, Globe } from "lucide-react"
import { Spinner } from "@/components/ui/loader"
import { toast } from "sonner"

import { cn } from "@/lib/utils"

interface DomainVerification {
  id: string
  domain: string
  verificationToken: string
  insightsToken: string
  scriptPath: string
  isVerified: boolean
  verifiedAt?: string
  lastChecked?: string
}

export default function DomainVerificationComponent() {
  const [domain, setDomain] = useState("")
  const [verification, setVerification] = useState<DomainVerification | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)

  useEffect(() => {
    fetchVerification()
  }, [])

  const fetchVerification = async () => {
    try {
      const response = await fetch("/api/publisher/domain-verification")
      if (response.ok) {
        const data = await response.json()
        if (data.domainVerification) {
          setVerification({
            id: data.domainVerification.id || "",
            domain: data.domainVerification.domain,
            verificationToken: data.domainVerification.verificationToken,
            insightsToken: data.domainVerification.insightsToken || "",
            scriptPath: data.domainVerification.scriptPath || "",
            isVerified: data.domainVerification.isVerified,
            verifiedAt: data.domainVerification.verifiedAt,
            lastChecked: data.domainVerification.lastChecked,
          })
          setDomain(data.domainVerification.domain)
        }
      }
    } catch (error) {
      console.error("Failed to fetch verification:", error)
    }
  }

  const initiateDomainVerification = async () => {
    if (!domain) {
      toast.error("Please enter a domain")
      return
    }
    setIsLoading(true)
    try {
      const response = await fetch("/api/publisher/domain-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain }),
      })
      const data = await response.json()
      if (response.ok) {
        setVerification({
          id: "",
          domain: data.domain,
          verificationToken: data.verificationToken,
          insightsToken: data.insightsToken || "",
          scriptPath: data.scriptPath || "",
          isVerified: false,
        })
        toast.success("Verification started")
        setTimeout(fetchVerification, 500)
      } else {
        toast.error(data.message || "Failed to start verification")
      }
    } catch (error) {
      toast.error("An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const verifyDomain = async () => {
    if (!verification) return
    setIsVerifying(true)
    try {
      const response = await fetch(`/api/publisher/domain-verification`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      })
      const data = await response.json()
      if (response.ok && data.isVerified) {
        setVerification({ ...verification, isVerified: true, verifiedAt: new Date().toISOString() })
        toast.success("Domain verified")
      } else {
        toast.error(data.message || "Domain not verified yet")
      }
    } catch (error) {
      toast.error("Verification failed")
    } finally {
      setIsVerifying(false)
    }
  }

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} copied to clipboard`)
  }

  const metaSnippet = verification
    ? `<meta name="site-verification" content="${verification.verificationToken}" />`
    : ""
  const scriptSnippet = verification
    ? `<script src="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/insights/${verification.scriptPath}?t=${verification.insightsToken}" async defer></script>`
    : ""

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 md:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-background text-brand">
          <Globe className="size-5" />
        </span>
        <div>
          <h2 className="font-display text-lg font-medium text-primary-text">Domain verification</h2>
          <p className="text-xs text-muted-text">Verify ownership to enable ads and analytics</p>
        </div>
      </div>

      {/* Domain entry */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-2">
          <Label htmlFor="domain" className="text-sm font-medium text-primary-text">Your domain</Label>
          <Input
            id="domain"
            placeholder="example.com"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            disabled={isLoading || verification?.isVerified}
            className="h-12 rounded-xl border-border bg-background/40 px-4 backdrop-blur"
          />
        </div>
        <Button
          onClick={initiateDomainVerification}
          disabled={isLoading || verification?.isVerified}
          className="h-12 rounded-full px-6 text-sm font-semibold"
        >
          {isLoading ? <Spinner size="sm" /> : "Generate snippet"}
        </Button>
      </div>

      {verification ? (
        <div className="mt-8 space-y-6">
          {/* Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary/40 p-4">
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                  verification.isVerified
                    ? "border-brand/30 bg-brand/10 text-brand"
                    : "border-warning/30 bg-warning/10 text-warning"
                )}
              >
                {verification.isVerified ? <CheckCircle className="size-3" /> : <AlertCircle className="size-3" />}
                {verification.isVerified ? "Verified" : "Pending"}
              </span>
              <span className="text-sm font-medium text-primary-text">{verification.domain}</span>
            </div>
            {verification.lastChecked ? (
              <span className="font-mono text-[11px] text-muted-text">
                Checked {new Date(verification.lastChecked).toLocaleTimeString()}
              </span>
            ) : null}
          </div>

          {!verification.isVerified ? (
            <p className="text-sm leading-6 text-secondary-text">
              Add one of the snippets below to your site, then click <span className="font-medium text-primary-text">Verify domain</span>.
            </p>
          ) : null}

          {/* Snippets */}
          <Tabs defaultValue="meta" className="w-full">
            <TabsList className="h-auto rounded-full border border-border bg-surface p-1">
              <TabsTrigger value="meta" className="rounded-full px-4 py-1.5 text-sm data-[state=active]:bg-brand data-[state=active]:text-[#08140C]">
                Meta tag
              </TabsTrigger>
              <TabsTrigger value="script" className="rounded-full px-4 py-1.5 text-sm data-[state=active]:bg-brand data-[state=active]:text-[#08140C]">
                Tracking script
              </TabsTrigger>
            </TabsList>

            <TabsContent value="meta" className="mt-4 space-y-2 focus-visible:outline-none">
              <Label className="text-xs text-muted-text">Add inside &lt;head&gt;</Label>
              <CodeRow value={metaSnippet} onCopy={() => copyToClipboard(metaSnippet, "Meta tag")} />
            </TabsContent>

            <TabsContent value="script" className="mt-4 space-y-2 focus-visible:outline-none">
              <Label className="text-xs text-muted-text">Add before &lt;/body&gt;</Label>
              <CodeRow value={scriptSnippet} onCopy={() => copyToClipboard(scriptSnippet, "Tracking script")} />
            </TabsContent>
          </Tabs>

          {!verification.isVerified ? (
            <div className="flex justify-end border-t border-border pt-6">
              <Button onClick={verifyDomain} disabled={isVerifying} className="h-11 rounded-full px-6 text-sm font-semibold">
                {isVerifying ? <Spinner size="sm" /> : <CheckCircle className="size-4" />}
                Verify domain
              </Button>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-xl border border-brand/30 bg-brand/[0.06] p-4">
              <CheckCircle className="mt-0.5 size-5 shrink-0 text-brand" />
              <p className="text-sm leading-6 text-secondary-text">
                <span className="font-medium text-primary-text">Verified.</span> Your domain is connected and analytics
                are now active.
              </p>
            </div>
          )}
        </div>
      ) : null}
    </section>
  )
}

function CodeRow({ value, onCopy }: { value: string; onCopy: () => void }) {
  return (
    <div className="relative">
      <div className="overflow-x-auto rounded-xl border border-border bg-surface-secondary/50 p-4 pr-12 font-mono text-[11px] leading-relaxed text-secondary-text">
        {value}
      </div>
      <button
        type="button"
        onClick={onCopy}
        className="absolute right-2 top-2 grid size-9 place-items-center rounded-lg text-muted-text transition-colors hover:text-brand"
        aria-label="Copy"
      >
        <Copy className="size-4" />
      </button>
    </div>
  )
}
