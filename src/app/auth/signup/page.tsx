"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { UserRole } from "@prisma/client"
import { AnimatePresence, motion } from "framer-motion"
import {
  IconArrowLeft,
  IconArrowRight,
  IconBuildingStore,
  IconCheck,
  IconSpeakerphone,
} from "@tabler/icons-react"

import { AuthField, FormError, PasswordField } from "@/components/auth/auth-form"
import { Spinner } from "@/components/ui/loader"
import { StepperShell } from "@/components/auth/stepper-shell"
import { Button } from "@/components/ui/button"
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

const steps = [
  {
    eyebrow: "Step 01 — Role",
    title: "How will you use AdNet?",
    description: "Pick the side of the exchange you'll operate on. You can add the other later.",
    stepTitle: "Choose your role",
    stepNote: "Publisher or advertiser",
  },
  {
    eyebrow: "Step 02 — Details",
    title: "Tell us about you.",
    description: "We'll set up your workspace under this name and email address.",
    stepTitle: "Your details",
    stepNote: "Name and work email",
  },
  {
    eyebrow: "Step 03 — Security",
    title: "Secure your account.",
    description: "Choose a strong password to protect your exchange workspace.",
    stepTitle: "Secure your account",
    stepNote: "Create a password",
  },
]

const EASE = [0.22, 1, 0.36, 1] as const

export default function SignUpPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)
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

  const isLastStep = step === steps.length - 1

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
  }

  const validateStep = (target: number) => {
    const nextErrors: FieldErrors = {}

    if (target === 0) {
      if (!formData.role) nextErrors.role = "Select how you will use the exchange."
    }

    if (target === 1) {
      if (formData.name.trim().length < 2) nextErrors.name = "Use at least 2 characters."
      if (!formData.email.trim()) nextErrors.email = "Enter your work email."
      else if (!/^\S+@\S+\.\S+$/.test(formData.email)) nextErrors.email = "Enter a valid email address."
    }

    if (target === 2) {
      if (formData.password.length < 8) nextErrors.password = "Use at least 8 characters."
      if (formData.confirmPassword !== formData.password) nextErrors.confirmPassword = "Passwords must match."
    }

    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const goBack = () => {
    setFormError("")
    setDirection(-1)
    setStep((current) => Math.max(0, current - 1))
  }

  const goToStep = (target: number) => {
    if (target >= step) return
    setFormError("")
    setDirection(-1)
    setStep(target)
  }

  const createAccount = async () => {
    setFormError("")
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

  const handleAdvance = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validateStep(step)) return

    if (isLastStep) {
      void createAccount()
      return
    }

    setDirection(1)
    setStep((current) => current + 1)
  }

  const active = steps[step]

  return (
    <StepperShell
      kicker="Create your account"
      steps={steps.map((s) => ({ title: s.stepTitle, note: s.stepNote }))}
      current={step}
      onStepClick={goToStep}
      footer={
        <p className="text-sm text-secondary-text">
          Already have an account?{" "}
          <Link href="/auth/signin" className="font-medium text-brand hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleAdvance}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: direction > 0 ? 24 : -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -24 : 24 }}
            transition={{ duration: 0.32, ease: EASE }}
          >
            <div className="mb-8 space-y-3">
              <span className="eyebrow">{active.eyebrow}</span>
              <h1 className="font-display text-3xl font-medium leading-[1.04] tracking-tight text-balance text-primary-text sm:text-4xl">
                {active.title}
              </h1>
              <p className="text-base leading-7 text-secondary-text">{active.description}</p>
            </div>

            <FormError>{formError}</FormError>

            <div className={cn(formError && "mt-6")}>
              {step === 0 ? (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {roles.map((role) => {
                      const selected = formData.role === role.value
                      return (
                        <button
                          key={role.value}
                          type="button"
                          onClick={() => handleInputChange("role", role.value)}
                          className={cn(
                            "min-h-36 rounded-2xl border p-5 text-left backdrop-blur transition-all hover:-translate-y-0.5",
                            selected
                              ? "border-brand bg-brand/10"
                              : "border-border bg-background/30 hover:border-brand/50"
                          )}
                          aria-pressed={selected}
                        >
                          <div className="mb-5 flex items-center justify-between">
                            <role.icon className="size-7 text-brand" stroke={1.5} />
                            {selected ? <IconCheck className="size-5 text-brand" stroke={2} /> : null}
                          </div>
                          <p className="font-display text-lg font-medium text-primary-text">{role.label}</p>
                          <p className="mt-1.5 text-sm leading-5 text-muted-text">{role.description}</p>
                        </button>
                      )
                    })}
                  </div>
                  {fieldErrors.role ? <p className="text-sm text-danger">{fieldErrors.role}</p> : null}
                </div>
              ) : null}

              {step === 1 ? (
                <div className="space-y-5">
                  <AuthField
                    id="name"
                    label="Full name"
                    autoComplete="name"
                    placeholder="John Smith"
                    value={formData.name}
                    onChange={(event) => handleInputChange("name", event.target.value)}
                    error={fieldErrors.name}
                    disabled={isLoading}
                    autoFocus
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
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-5">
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
                    autoFocus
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
                </div>
              ) : null}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="mt-9 flex items-center justify-between gap-4 border-t border-border/70 pt-6">
          {step === 0 ? (
            <Link
              href="/auth/signin"
              className="text-sm font-medium text-muted-text transition-colors hover:text-primary-text hover:no-underline"
            >
              I already have an account
            </Link>
          ) : (
            <Button
              type="button"
              variant="ghost"
              onClick={goBack}
              disabled={isLoading}
              className="h-12 rounded-full px-5 text-sm font-medium text-secondary-text hover:text-primary-text"
            >
              <IconArrowLeft className="size-4" stroke={1.75} />
              Back
            </Button>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="h-12 rounded-full bg-brand px-7 text-base font-semibold text-primary-foreground shadow-[0_14px_34px_-16px_var(--brand-glow)] transition-all hover:bg-brand-hover hover:-translate-y-0.5"
          >
            {isLoading ? (
              <>
                <Spinner size="sm" />
                Creating account
              </>
            ) : isLastStep ? (
              <>
                Create account
                <IconArrowRight className="size-5" stroke={2} />
              </>
            ) : (
              <>
                Continue
                <IconArrowRight className="size-5" stroke={2} />
              </>
            )}
          </Button>
        </div>
      </form>
    </StepperShell>
  )
}
