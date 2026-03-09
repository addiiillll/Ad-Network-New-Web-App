"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Copy, CheckCircle, AlertCircle, Globe, Code, Loader2 } from "lucide-react"
import { toast } from "sonner"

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
            id: data.domainVerification.id || '',
            domain: data.domainVerification.domain,
            verificationToken: data.domainVerification.verificationToken,
            insightsToken: data.domainVerification.insightsToken || '',
            scriptPath: data.domainVerification.scriptPath || '',
            isVerified: data.domainVerification.isVerified,
            verifiedAt: data.domainVerification.verifiedAt,
            lastChecked: data.domainVerification.lastChecked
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
          id: '',
          domain: data.domain,
          verificationToken: data.verificationToken,
          insightsToken: data.insightsToken || '',
          scriptPath: data.scriptPath || '',
          isVerified: false
        })
        toast.success("Domain verification initiated")
        // Refresh to get complete data
        setTimeout(fetchVerification, 500)
      } else {
        toast.error(data.message || "Failed to initiate verification")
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
        toast.success("Domain verified successfully!")
      } else {
        toast.error(data.message || "Domain verification failed")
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

  return (
    <div className="space-y-6">
      <Card className="border-border/40 bg-background/50 backdrop-blur-sm rounded-3xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
          <Globe className="h-24 w-24" />
        </div>

        <CardHeader className="p-6 md:p-8 pb-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
              <Globe className="h-6 w-6" />
            </div>
            <div className="space-y-0.5">
              <CardTitle className="text-lg font-bold text-foreground">Domain Stewardship</CardTitle>
              <p className="text-[11px] font-bold text-muted-foreground/60 uppercase tracking-tight">Ownership verification & traffic telemetry</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 md:p-8 space-y-8 pt-0 relative z-10">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 space-y-2">
              <Label htmlFor="domain" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Inventory Root Domain</Label>
              <Input
                id="domain"
                placeholder="example.com"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                disabled={isLoading || verification?.isVerified}
                className="h-12 border-border/40 bg-background/50 rounded-2xl focus:ring-brand/30 px-5"
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={initiateDomainVerification}
                disabled={isLoading || verification?.isVerified}
                className="h-12 px-8 rounded-2xl bg-brand font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-brand/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Initialize Setup"
                )}
              </Button>
            </div>
          </div>

          {verification && (
            <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-background/40 border border-border/40">
                <div className="flex items-center gap-4">
                  <Badge className={`${verification.isVerified ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'} border-none px-3 py-1 text-[10px] font-black uppercase tracking-widest`}>
                    {verification.isVerified ? (
                      <>
                        <CheckCircle className="h-3 w-3 mr-1.5" />
                        Verified
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3 w-3 mr-1.5" />
                        Awaiting DNS/Meta
                      </>
                    )}
                  </Badge>
                  <span className="text-xs font-bold text-foreground">
                    {verification.domain}
                  </span>
                </div>
                {verification.lastChecked && (
                  <span className="text-[10px] text-muted-foreground font-medium italic">
                    Last scanned: {new Date(verification.lastChecked).toLocaleTimeString()}
                  </span>
                )}
              </div>

              {!verification.isVerified && (
                <div className="p-4 rounded-2xl bg-brand/5 border border-brand/20 flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center text-brand shrink-0">
                    <Code className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-brand uppercase tracking-widest">Verification Protocol</p>
                    <p className="text-[11px] text-muted-foreground font-medium leading-relaxed">
                      Deploy the generated security handshake to your digital inventory to authorize real-time traffic analysis.
                    </p>
                  </div>
                </div>
              )}

              <Tabs defaultValue="meta" className="w-full">
                <TabsList className="bg-background/50 backdrop-blur-md border border-border/40 p-1 rounded-xl h-11 mb-6">
                  <TabsTrigger value="meta" className="rounded-lg px-6 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-brand data-[state=active]:text-white transition-all">Security Meta Tag</TabsTrigger>
                  <TabsTrigger value="script" className="rounded-lg px-6 text-[10px] font-bold uppercase tracking-widest data-[state=active]:bg-brand data-[state=active]:text-white transition-all">Insights Telemetry</TabsTrigger>
                </TabsList>

                <TabsContent value="meta" className="space-y-3 mt-0 focus-visible:ring-0">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Embed within &lt;head&gt;</Label>
                  <div className="relative group">
                    <div className="bg-background/80 border border-border/40 p-4 rounded-2xl text-[11px] font-mono text-foreground overflow-x-auto pr-14 leading-relaxed">
                      {`<meta name="site-verification" content="${verification.verificationToken}" />`}
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="absolute top-2 right-2 h-10 w-10 rounded-xl hover:bg-brand/10 hover:text-brand transition-all"
                      onClick={() => copyToClipboard(
                        `<meta name="site-verification" content="${verification.verificationToken}" />`,
                        "Meta tag"
                      )}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="script" className="space-y-3 mt-0 focus-visible:ring-0">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Deploy before &lt;/body&gt;</Label>
                  <div className="relative group">
                    <div className="bg-background/80 border border-border/40 p-4 rounded-2xl text-[11px] font-mono text-foreground overflow-x-auto pr-14 leading-relaxed">
                      {`<script src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/insights/${verification.scriptPath}?t=${verification.insightsToken}" async defer></script>`}
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="absolute top-2 right-2 h-10 w-10 rounded-xl hover:bg-brand/10 hover:text-brand transition-all"
                      onClick={() => copyToClipboard(
                        `<script src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/insights/${verification.scriptPath}?t=${verification.insightsToken}" async defer></script>`,
                        "Analytics script"
                      )}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>

              {!verification.isVerified && (
                <div className="flex justify-end pt-4 border-t border-border/40">
                  <Button
                    onClick={verifyDomain}
                    disabled={isVerifying}
                    className="h-12 px-8 rounded-2xl bg-emerald-500 font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    {isVerifying ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    )}
                    Execute Verification
                  </Button>
                </div>
              )}

              {verification.isVerified && (
                <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                    <span className="font-bold text-foreground block mb-0.5">Telemetry Active</span>
                    Domain verified! Traffic data is now being ingested for yield optimization.
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}