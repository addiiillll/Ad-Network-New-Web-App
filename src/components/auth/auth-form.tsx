"use client"

import type React from "react"
import { IconAlertCircle, IconEye, IconEyeOff, IconLoader2 } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type FieldProps = {
  id: string
  label: string
  error?: string
  className?: string
} & React.ComponentProps<typeof Input>

export function AuthField({ id, label, error, className, ...props }: FieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium text-primary-text">
        {label}
      </Label>
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn("h-11 rounded-md border-border bg-surface px-3 text-base shadow-none md:text-sm", className)}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className="flex items-center gap-2 text-sm text-danger">
          <IconAlertCircle className="size-4" stroke={1.75} />
          {error}
        </p>
      ) : null}
    </div>
  )
}

type PasswordFieldProps = FieldProps & {
  visible: boolean
  onVisibleChange: () => void
}

export function PasswordField({ visible, onVisibleChange, className, ...props }: PasswordFieldProps) {
  return (
    <div className="relative">
      <AuthField
        {...props}
        type={visible ? "text" : "password"}
        className={cn("pr-12", className)}
      />
      <button
        type="button"
        onClick={onVisibleChange}
        className="absolute right-2 top-8 grid size-9 place-items-center rounded-sm text-muted-foreground transition-colors hover:text-primary-text"
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <IconEyeOff className="size-5" stroke={1.75} /> : <IconEye className="size-5" stroke={1.75} />}
      </button>
    </div>
  )
}

export function FormError({ children }: { children?: React.ReactNode }) {
  if (!children) return null

  return (
    <div className="flex gap-3 rounded-md border border-danger/30 bg-danger/10 p-3 text-sm text-danger" role="alert">
      <IconAlertCircle className="mt-0.5 size-4 shrink-0" stroke={1.75} />
      <p>{children}</p>
    </div>
  )
}

export function SubmitButton({
  loading,
  loadingLabel,
  children,
  className,
  ...props
}: React.ComponentProps<typeof Button> & {
  loading?: boolean
  loadingLabel: string
}) {
  return (
    <Button
      type="submit"
      disabled={loading || props.disabled}
      className={cn("h-11 w-full rounded-md bg-brand text-primary-foreground shadow-none hover:bg-brand-hover", className)}
      {...props}
    >
      {loading ? (
        <>
          <IconLoader2 className="size-5 animate-spin" stroke={1.75} />
          {loadingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  )
}
