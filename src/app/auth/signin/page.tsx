"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { IconShieldCheck } from "@tabler/icons-react"

import { AuthField, FormError, PasswordField, SubmitButton } from "@/components/auth/auth-form"
import { AuthShell } from "@/components/auth/auth-shell"

type FieldErrors = {
  email?: string
  password?: string
}

export default function SignInPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formError, setFormError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const validate = () => {
    const nextErrors: FieldErrors = {}

    if (!email.trim()) nextErrors.email = "Enter your work email."
    else if (!/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = "Enter a valid email address."

    if (!password) nextErrors.password = "Enter your password."

    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError("")

    if (!validate()) return

    setIsLoading(true)
    const normalizedEmail = email.trim().toLowerCase()

    try {
      const result = await signIn("credentials", {
        email: normalizedEmail,
        password,
        redirect: false,
      })

      if (result?.error) {
        setFormError("Those credentials did not clear the exchange gateway.")
        return
      }

      router.push("/dashboard")
    } catch {
      setFormError("The sign-in route was interrupted. Try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Secure exchange access"
      title="Sign in to route traffic."
      description="Enter your credentials to return to your publisher, advertiser, or admin workspace."
    >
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
          error={fieldErrors.email}
          disabled={isLoading}
        />

        <PasswordField
          id="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={fieldErrors.password}
          disabled={isLoading}
          visible={showPassword}
          onVisibleChange={() => setShowPassword((current) => !current)}
        />

        <div className="flex justify-end">
          <Link href="/auth/forgot-password" className="text-sm font-medium text-brand hover:underline">
            Forgot password?
          </Link>
        </div>

        <label className="flex min-h-11 items-center gap-3 text-sm text-secondary-text">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            className="size-4 rounded-sm border-border accent-brand"
          />
          Keep this device connected
        </label>

        <SubmitButton loading={isLoading} loadingLabel="Signing in">
          <IconShieldCheck className="size-5" stroke={1.75} />
          Sign in
        </SubmitButton>
      </form>

      <div className="mt-8 space-y-4 border-t border-border pt-6 text-center">
        <p className="text-sm text-secondary-text">
          New to the exchange?{" "}
          <Link href="/auth/signup" className="font-medium text-brand hover:underline">
            Create an account
          </Link>
        </p>
        <Link href="/auth/admin" className="text-xs font-medium uppercase tracking-widest text-muted-foreground hover:text-brand">
          Admin gateway
        </Link>
      </div>
    </AuthShell>
  )
}
