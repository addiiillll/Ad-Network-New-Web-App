"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { UserRole } from "@prisma/client"
import {
  IconBuildingStore,
  IconCheck,
  IconRoute,
  IconSpeakerphone,
} from "@tabler/icons-react"

import { AuthField, FormError, PasswordField, SubmitButton } from "@/components/auth/auth-form"
import { AuthShell } from "@/components/auth/auth-shell"
import { cn } from "@/lib/utils"

type FieldErrors = {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
  role?: string
}

const roles = [
  {
    value: "PUBLISHER" as UserRole,
    label: "Publisher",
    description: "I want to route inventory and monetize verified traffic.",
    icon: IconBuildingStore,
  },
  {
    value: "ADVERTISER" as UserRole,
    label: "Advertiser",
    description: "I want to reach audiences through accountable demand.",
    icon: IconSpeakerphone,
  },
]

export default function SignUpPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "" as UserRole | "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formError, setFormError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
  }

  const validate = () => {
    const nextErrors: FieldErrors = {}

    if (formData.name.trim().length < 2) nextErrors.name = "Use at least 2 characters."
    if (!formData.email.trim()) nextErrors.email = "Enter your work email."
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) nextErrors.email = "Enter a valid email address."
    if (formData.password.length < 8) nextErrors.password = "Use at least 8 characters."
    if (formData.confirmPassword !== formData.password) nextErrors.confirmPassword = "Passwords must match."
    if (!formData.role) nextErrors.role = "Select how you will use the exchange."

    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError("")

    if (!validate()) return

    setIsLoading(true)
    const normalizedEmail = formData.email.trim().toLowerCase()

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: normalizedEmail,
          password: formData.password,
          role: formData.role,
        }),
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.message || "Account creation failed")

      const signInResult = await signIn("credentials", {
        email: normalizedEmail,
        password: formData.password,
        redirect: false,
      })

      if (signInResult?.error) {
        router.push("/auth/signin")
        return
      }

      router.push(formData.role === "PUBLISHER" ? "/onboarding/publisher" : "/onboarding/advertiser")
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Account creation was interrupted. Try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Create exchange account"
      title="Join the traffic marketplace."
      description="Choose your exchange role, then create a secure workspace for inventory or demand."
    >
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <FormError>{formError}</FormError>

        <div className="space-y-3">
          <p className="text-sm font-medium text-primary-text">Exchange role</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {roles.map((role) => {
              const selected = formData.role === role.value

              return (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => handleInputChange("role", role.value)}
                  className={cn(
                    "min-h-32 rounded-lg border bg-surface p-4 text-left transition-colors hover:border-brand",
                    selected ? "border-brand" : "border-border"
                  )}
                  aria-pressed={selected}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="grid size-10 place-items-center rounded-md border border-border bg-surface-secondary">
                      <role.icon className="size-5 text-brand" stroke={1.75} />
                    </div>
                    {selected ? <IconCheck className="size-5 text-success" stroke={1.75} /> : null}
                  </div>
                  <p className="text-sm font-semibold text-primary-text">{role.label}</p>
                  <p className="mt-2 text-sm leading-5 text-muted-foreground">{role.description}</p>
                </button>
              )
            })}
          </div>
          {fieldErrors.role ? <p className="text-sm text-danger">{fieldErrors.role}</p> : null}
        </div>

        <AuthField
          id="name"
          label="Full name"
          autoComplete="name"
          placeholder="John Smith"
          value={formData.name}
          onChange={(event) => handleInputChange("name", event.target.value)}
          error={fieldErrors.name}
          disabled={isLoading}
        />

        <AuthField
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={formData.email}
          onChange={(event) => handleInputChange("email", event.target.value)}
          error={fieldErrors.email}
          disabled={isLoading}
        />

        <PasswordField
          id="password"
          label="Password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          value={formData.password}
          onChange={(event) => handleInputChange("password", event.target.value)}
          error={fieldErrors.password}
          disabled={isLoading}
          visible={showPassword}
          onVisibleChange={() => setShowPassword((current) => !current)}
        />

        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter password"
          value={formData.confirmPassword}
          onChange={(event) => handleInputChange("confirmPassword", event.target.value)}
          error={fieldErrors.confirmPassword}
          disabled={isLoading}
          visible={showConfirmPassword}
          onVisibleChange={() => setShowConfirmPassword((current) => !current)}
        />

        <SubmitButton loading={isLoading} loadingLabel="Creating account">
          <IconRoute className="size-5" stroke={1.75} />
          Create account
        </SubmitButton>
      </form>

      <div className="mt-8 border-t border-border pt-6 text-center">
        <p className="text-sm text-secondary-text">
          Already connected?{" "}
          <Link href="/auth/signin" className="font-medium text-brand hover:underline">
            Sign in
          </Link>
        </p>
        <p className="mx-auto mt-4 max-w-sm text-xs leading-5 text-muted-foreground">
          By creating an account, you agree to operate within marketplace quality, billing, and traffic verification policies.
        </p>
      </div>
    </AuthShell>
  )
}
