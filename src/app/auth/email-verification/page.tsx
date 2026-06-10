"use client"

import type React from "react"
import { Suspense, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { IconMailCheck, IconMailForward, IconShieldCheck } from "@tabler/icons-react"

import { FormError, SubmitButton } from "@/components/auth/auth-form"
import { AuthShell } from "@/components/auth/auth-shell"

export default function EmailVerificationPage() {
  return (
    <Suspense fallback={<EmailVerificationFallback />}>
      <EmailVerificationContent />
    </Suspense>
  )
}

function EmailVerificationContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const [isResending, setIsResending] = useState(false)
  const [resent, setResent] = useState(false)

  const handleResend = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsResending(true)
    await new Promise((resolve) => setTimeout(resolve, 400))
    setIsResending(false)
    setResent(true)
  }

  const verified = Boolean(token)

  return (
    <AuthShell
      eyebrow="Email verification"
      title={verified ? "Email route confirmed." : "Verify your email."}
      description="Keep exchange workspaces accountable by confirming the email tied to every operator."
      compact
    >
      <div className="space-y-6 rounded-lg border border-border bg-surface p-6">
        <div className="grid size-12 place-items-center rounded-md border border-border bg-surface-secondary">
          {verified ? (
            <IconShieldCheck className="size-6 text-success" stroke={1.75} />
          ) : (
            <IconMailCheck className="size-6 text-brand" stroke={1.75} />
          )}
        </div>

        {verified ? (
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-primary-text">Verification state ready</h2>
            <p className="text-sm leading-6 text-secondary-text">
              A token is present in the route. Connect the verification endpoint to mark the account email as confirmed.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-primary-text">Pending confirmation</h2>
              <p className="text-sm leading-6 text-secondary-text">
                Use the verification link from your inbox. If the link expired, request a fresh route below.
              </p>
            </div>
            <FormError>{resent ? "Email delivery is not connected to an API yet. The resend state is ready for integration." : ""}</FormError>
            <form onSubmit={handleResend}>
              <SubmitButton loading={isResending} loadingLabel="Preparing resend">
                <IconMailForward className="size-5" stroke={1.75} />
                Resend verification
              </SubmitButton>
            </form>
          </>
        )}

        <Link href="/auth/signin" className="inline-flex min-h-11 items-center text-sm font-medium text-brand hover:underline">
          Continue to sign in
        </Link>
      </div>
    </AuthShell>
  )
}

function EmailVerificationFallback() {
  return (
    <AuthShell
      eyebrow="Email verification"
      title="Verify your email."
      description="Keep exchange workspaces accountable by confirming the email tied to every operator."
      compact
    >
      <div className="space-y-6 rounded-lg border border-border bg-surface p-6">
        <div className="grid size-12 place-items-center rounded-md border border-border bg-surface-secondary">
          <IconMailCheck className="size-6 text-brand" stroke={1.75} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-primary-text">Checking route</h2>
          <p className="text-sm leading-6 text-secondary-text">Preparing the verification state.</p>
        </div>
      </div>
    </AuthShell>
  )
}
