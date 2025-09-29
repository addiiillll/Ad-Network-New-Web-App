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
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Domain Verification & Analytics Setup
          </CardTitle>
          <CardDescription>
            Verify your domain ownership and enable traffic analytics for fair bidding
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Label htmlFor="domain" className="mb-2">Website Domain</Label>
              <Input
                id="domain"
                placeholder="example.com"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                disabled={isLoading || verification?.isVerified}
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={initiateDomainVerification}
                disabled={isLoading || verification?.isVerified}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Setup Verification"
                )}
              </Button>
            </div>
          </div>

          {verification && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant={verification.isVerified ? "default" : "secondary"}>
                  {verification.isVerified ? (
                    <>
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Verified
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Pending
                    </>
                  )}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  Domain: {verification.domain}
                </span>
              </div>

              {!verification.isVerified && (
                <Alert>
                  <Code className="h-4 w-4" />
                  <AlertDescription>
                    Add the following code to your website to complete verification and enable analytics
                  </AlertDescription>
                </Alert>
              )}

              <Tabs defaultValue="meta" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="meta">Meta Tag</TabsTrigger>
                  <TabsTrigger value="script">Analytics Script</TabsTrigger>
                </TabsList>

                <TabsContent value="meta" className="space-y-2">
                  <Label>Add this meta tag to your website's &lt;head&gt; section:</Label>
                  <div className="relative">
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
                      <code>{`<meta name="site-verification" content="${verification.verificationToken}" />`}</code>
                    </pre>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="absolute top-2 right-2"
                      onClick={() => copyToClipboard(
                        `<meta name="site-verification" content="${verification.verificationToken}" />`,
                        "Meta tag"
                      )}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="script" className="space-y-2">
                  <Label>Add this script before the closing &lt;/body&gt; tag:</Label>
                  <div className="relative">
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
                      <code>{`<script src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/insights/${verification.scriptPath}?t=${verification.insightsToken}" async defer></script>`}</code>
                    </pre>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="absolute top-2 right-2"
                      onClick={() => copyToClipboard(
                        `<script src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/insights/${verification.scriptPath}?t=${verification.insightsToken}" async defer></script>`,
                        "Analytics script"
                      )}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>

              {!verification.isVerified && (
                <div className="flex gap-2">
                  <Button onClick={verifyDomain} disabled={isVerifying}>
                    {isVerifying ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    )}
                    Verify Domain
                  </Button>
                </div>
              )}

              {verification.isVerified && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    Domain verified! Analytics tracking is now active. Your traffic data will be used for fair bidding optimization.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}