'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Shield, CheckCircle, AlertCircle, Copy, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'

interface DomainVerificationData {
  isVerified: boolean
  websiteUrl: string
  domainVerification: {
    domain: string
    isVerified: boolean
    verifiedAt: string | null
    lastChecked: string | null
    verificationToken: string
  } | null
}

export default function DomainVerification() {
  const [verificationData, setVerificationData] = useState<DomainVerificationData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isStarting, setIsStarting] = useState(false)

  useEffect(() => {
    fetchVerificationStatus()
  }, [])

  const fetchVerificationStatus = async () => {
    try {
      const response = await fetch('/api/publisher/domain-verification')
      if (response.ok) {
        const data = await response.json()
        setVerificationData(data)
      }
    } catch (error) {
      console.error('Failed to fetch verification status:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const startVerification = async () => {
    if (!verificationData?.websiteUrl) return

    setIsStarting(true)
    try {
      const response = await fetch('/api/publisher/domain-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: verificationData.websiteUrl })
      })

      const data = await response.json()

      if (response.ok) {
        await fetchVerificationStatus()
        toast.success('Verification setup complete! Please add the meta tag to your website.')
      } else {
        toast.error(data.message || 'Failed to setup verification')
      }
    } catch (error) {
      toast.error('Failed to setup verification')
    } finally {
      setIsStarting(false)
    }
  }

  const verifyDomain = async () => {
    setIsVerifying(true)
    try {
      const response = await fetch('/api/publisher/domain-verification', {
        method: 'PUT'
      })

      const data = await response.json()

      if (data.isVerified) {
        toast.success('Domain verified successfully!')
        await fetchVerificationStatus()
      } else {
        toast.error(data.message || 'Verification failed')
      }
    } catch (error) {
      toast.error('Verification failed')
    } finally {
      setIsVerifying(false)
    }
  }

  const copyMetaTag = async () => {
    if (!verificationData?.domainVerification?.verificationToken) return

    const metaTag = `<meta name="ad-network-verification" content="${verificationData.domainVerification.verificationToken}">`
    
    try {
      await navigator.clipboard.writeText(metaTag)
      toast.success('Meta tag copied to clipboard!')
    } catch (error) {
      toast.error('Failed to copy meta tag')
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-6">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Domain Verification
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">{verificationData?.websiteUrl}</p>
            <p className="text-sm text-muted-foreground">
              {verificationData?.domainVerification?.domain || 'Not configured'}
            </p>
          </div>
          <Badge variant={verificationData?.isVerified ? 'default' : 'secondary'}>
            {verificationData?.isVerified ? (
              <>
                <CheckCircle className="h-3 w-3 mr-1" />
                Verified
              </>
            ) : (
              <>
                <AlertCircle className="h-3 w-3 mr-1" />
                Not Verified
              </>
            )}
          </Badge>
        </div>

        {!verificationData?.isVerified && (
          <>
            {!verificationData?.domainVerification ? (
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    You need to verify domain ownership before creating ad spaces. This ensures security and prevents unauthorized use.
                  </AlertDescription>
                </Alert>
                <Button onClick={startVerification} disabled={isStarting}>
                  {isStarting ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Shield className="h-4 w-4 mr-2" />
                  )}
                  Start Verification
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Alert>
                  <AlertDescription>
                    <strong>Step 1:</strong> Add this meta tag to your website's &lt;head&gt; section:
                  </AlertDescription>
                </Alert>
                
                <div className="bg-muted p-3 rounded-md">
                  <code className="text-sm break-all">
                    &lt;meta name="ad-network-verification" content="{verificationData.domainVerification.verificationToken}"&gt;
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-2"
                    onClick={copyMetaTag}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>

                <Alert>
                  <AlertDescription>
                    <strong>Step 2:</strong> Click "Verify Domain" after adding the meta tag to your homepage.
                  </AlertDescription>
                </Alert>

                <div className="flex gap-2">
                  <Button onClick={verifyDomain} disabled={isVerifying}>
                    {isVerifying ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    )}
                    Verify Domain
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => window.open(verificationData.websiteUrl, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open Website
                  </Button>
                </div>

                {verificationData.domainVerification.lastChecked && (
                  <p className="text-xs text-muted-foreground">
                    Last checked: {new Date(verificationData.domainVerification.lastChecked).toLocaleString()}
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {verificationData?.isVerified && verificationData.domainVerification?.verifiedAt && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              Domain verified on {new Date(verificationData.domainVerification.verifiedAt).toLocaleString()}. 
              You can now create ad spaces and start monetizing your website!
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}