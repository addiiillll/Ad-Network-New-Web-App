"use client"

import type React from "react"
import { Suspense, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { IconKey, IconShieldCheck } from "@tabler/icons-react"

import { FormError, PasswordField, SubmitButton } from "@/components/auth/auth-form"
import { AuthShell } from "@/components/auth/auth-shell"

type FieldErrors = {
  password?: string
  confirmPassword?: string
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordContent />
    </Suspense>
  )
}

function ResetPasswordContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState(token ? "" : "This reset route is missing a token.")
  const [isLoading, setIsLoading] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: FieldErrors = {}
    setFormError("")

    if (!token) setFormError("This reset route is missing a token.")
    if (password.length < 8) nextErrors.password = "Use at least 8 characters."
    if (confirmPassword !== password) nextErrors.confirmPassword = "Passwords must match."

    setFieldErrors(nextErrors)
    if (!token || Object.keys(nextErrors).length > 0) return

    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 400))
    setIsLoading(false)
    setIsComplete(true)
  }

  return (
    <AuthShell
      eyebrow="Secure credential reset"
      title="Set a new password."
      description="Complete the reset route with a stronger password for your exchange workspace."
      compact
    >
      {isComplete ? (
        <div className="space-y-6 rounded-lg border border-border bg-surface p-6">
          <div className="grid size-12 place-items-center rounded-md border border-border bg-surface-secondary">
            <IconShieldCheck className="size-6 text-success" stroke={1.75} />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-primary-text">Password route completed</h2>
            <p className="text-sm leading-6 text-secondary-text">
              The success state is ready. Connect the reset endpoint to persist the new password.
            </p>
          </div>
          <Link href="/auth/signin" className="inline-flex min-h-11 items-center text-sm font-medium text-brand hover:underline">
            Continue to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <FormError>{formError}</FormError>

          <PasswordField
            id="password"
            label="New password"
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={fieldErrors.password}
            disabled={isLoading}
            visible={showPassword}
            onVisibleChange={() => setShowPassword((current) => !current)}
          />

          <PasswordField
            id="confirmPassword"
            label="Confirm new password"
            autoComplete="new-password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            error={fieldErrors.confirmPassword}
            disabled={isLoading}
            visible={showConfirmPassword}
            onVisibleChange={() => setShowConfirmPassword((current) => !current)}
          />

          <SubmitButton loading={isLoading} loadingLabel="Completing route">
            <IconKey className="size-5" stroke={1.75} />
            Reset password
          </SubmitButton>
        </form>
      )}
    </AuthShell>
  )
}

function ResetPasswordFallback() {
  return (
    <AuthShell
      eyebrow="Secure credential reset"
      title="Set a new password."
      description="Complete the reset route with a stronger password for your exchange workspace."
      compact
    >
      <div className="space-y-6 rounded-lg border border-border bg-surface p-6">
        <div className="grid size-12 place-items-center rounded-md border border-border bg-surface-secondary">
          <IconKey className="size-6 text-brand" stroke={1.75} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-primary-text">Checking route</h2>
          <p className="text-sm leading-6 text-secondary-text">Preparing the reset state.</p>
        </div>
      </div>
    </AuthShell>
  )
}
