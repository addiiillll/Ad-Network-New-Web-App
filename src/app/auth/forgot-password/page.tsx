"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { IconMailForward } from "@tabler/icons-react"

import { AuthField, FormError, SubmitButton } from "@/components/auth/auth-form"
import { AuthShell } from "@/components/auth/auth-shell"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState("")
  const [formError, setFormError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setEmailError("")
    setFormError("")

    if (!email.trim()) {
      setEmailError("Enter the email connected to your workspace.")
      return
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setEmailError("Enter a valid email address.")
      return
    }

    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 400))
    setIsLoading(false)
    setIsSubmitted(true)
    setFormError("Password reset delivery is not connected to an API yet. The page state is ready for the reset service.")
  }

  return (
    <AuthShell
      eyebrow="Recover exchange access"
      title="Reset your password."
      description="Enter the email for your workspace and the reset route will be prepared for secure delivery."
      compact
    >
      {isSubmitted ? (
        <div className="space-y-6 rounded-lg border border-border bg-surface p-6">
          <div className="grid size-12 place-items-center rounded-md border border-border bg-surface-secondary">
            <IconMailForward className="size-6 text-brand" stroke={1.75} />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-primary-text">Reset route prepared</h2>
            <p className="text-sm leading-6 text-secondary-text">
              The interface is ready for <span className="font-medium text-primary-text">{email}</span>. Connect the password email endpoint to send the actual reset link.
            </p>
          </div>
          <Link href="/auth/signin" className="inline-flex min-h-11 items-center text-sm font-medium text-brand hover:underline">
            Return to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <FormError>{formError}</FormError>
          <AuthField
            id="email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={emailError}
            disabled={isLoading}
          />
          <SubmitButton loading={isLoading} loadingLabel="Preparing route">
            <IconMailForward className="size-5" stroke={1.75} />
            Request reset link
          </SubmitButton>
        </form>
      )}

      <div className="mt-8 border-t border-border pt-6 text-center">
        <Link href="/auth/signin" className="text-sm font-medium text-brand hover:underline">
          Back to sign in
        </Link>
      </div>
    </AuthShell>
  )
}
