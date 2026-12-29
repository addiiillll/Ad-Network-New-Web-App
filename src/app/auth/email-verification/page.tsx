"use client"

import type React from "react"
import { Suspense, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { IconMailCheck, IconMailForward } from "@tabler/icons-react"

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
      title="Confirm your email"
      description="We use this address for approvals, receipts and payouts."
      compact
    >
      <div className="space-y-6 rounded-lg border border-border bg-surface p-6">
        <div className="grid size-12 place-items-center rounded-md border border-border bg-surface-secondary">
          {verified ? (
            <IconMailCheck className="size-6 text-warning" stroke={1.75} />
          ) : (
            <IconMailCheck className="size-6 text-brand" stroke={1.75} />
          )}
        </div>

        {verified ? (
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-primary-text">Confirmation links are not working yet</h2>
            <p className="text-sm leading-6 text-secondary-text">
              Your email has not been marked as confirmed. You can still sign in and use your account.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-primary-text">Not confirmed yet</h2>
              <p className="text-sm leading-6 text-secondary-text">
                You can sign in and use your account without this step.
              </p>
            </div>
            <FormError>{resent ? "Confirmation emails are not working yet, so nothing was sent." : ""}</FormError>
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
      title="Confirm your email"
      description="We use this address for approvals, receipts and payouts."
      compact
    >
      <div className="space-y-6 rounded-lg border border-border bg-surface p-6">
        <div className="grid size-12 place-items-center rounded-md border border-border bg-surface-secondary">
          <IconMailCheck className="size-6 text-brand" stroke={1.75} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-primary-text">Checking your link</h2>
          <p className="text-sm leading-6 text-secondary-text">This takes a moment.</p>
        </div>
      </div>
    </AuthShell>
  )
}
