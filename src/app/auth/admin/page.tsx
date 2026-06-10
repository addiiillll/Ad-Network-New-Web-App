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

export default function AdminSignInPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formError, setFormError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const validate = () => {
    const nextErrors: FieldErrors = {}

    if (!email.trim()) nextErrors.email = "Enter an admin email."
    else if (!/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = "Enter a valid email address."

    if (!password) nextErrors.password = "Enter the admin password."

    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError("")

    if (!validate()) return

    setIsLoading(true)

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setFormError("Admin credentials did not clear the control gateway.")
        return
      }

      router.push("/dashboard/admin")
    } catch {
      setFormError("The admin route was interrupted. Try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Admin control gateway"
      title="Enter exchange control."
      description="Restricted access for reviewing publishers, advertisers, campaigns, and traffic quality signals."
      compact
    >
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <FormError>{formError}</FormError>

        <AuthField
          id="email"
          label="Admin email"
          type="email"
          autoComplete="email"
          placeholder="admin@adnetwork.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fieldErrors.email}
          disabled={isLoading}
        />

        <PasswordField
          id="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter admin password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={fieldErrors.password}
          disabled={isLoading}
          visible={showPassword}
          onVisibleChange={() => setShowPassword((current) => !current)}
        />

        <SubmitButton loading={isLoading} loadingLabel="Opening gateway">
          <IconShieldCheck className="size-5" stroke={1.75} />
          Admin sign in
        </SubmitButton>
      </form>

      <div className="mt-8 border-t border-border pt-6 text-center">
        <Link href="/auth/signin" className="text-sm font-medium text-brand hover:underline">
          Standard sign in
        </Link>
      </div>
    </AuthShell>
  )
}
