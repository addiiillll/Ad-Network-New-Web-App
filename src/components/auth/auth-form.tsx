"use client"

import type React from "react"
import { IconAlertCircle, IconEye, IconEyeOff } from "@tabler/icons-react"
import { Spinner } from "@/components/ui/loader"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type FieldProps = {
  id: string
  label: string
  error?: string
  className?: string
  trailing?: React.ReactNode
} & React.ComponentProps<typeof Input>

export function AuthField({ id, label, error, className, trailing, ...props }: FieldProps) {
  return (
    <div className="space-y-2.5">
      <Label htmlFor={id} className="text-sm font-medium text-primary-text">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            "h-12 rounded-xl border-border bg-surface px-4 text-base shadow-none transition-colors focus-visible:border-brand md:text-sm",
            trailing && "pr-12",
            className
          )}
          {...props}
        />
        {trailing}
      </div>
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
    <AuthField
      {...props}
      type={visible ? "text" : "password"}
      className={className}
      trailing={
        <button
          type="button"
          onClick={onVisibleChange}
          className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted-text transition-colors hover:text-primary-text"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <IconEyeOff className="size-5" stroke={1.75} /> : <IconEye className="size-5" stroke={1.75} />}
        </button>
      }
    />
  )
}

export function FormError({ children }: { children?: React.ReactNode }) {
  if (!children) return null

  return (
    <div className="flex gap-3 rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-sm text-danger" role="alert">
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
      className={cn(
        "h-12 w-full rounded-full bg-brand text-base font-semibold text-primary-foreground shadow-[0_14px_34px_-16px_var(--brand-glow)] transition-all hover:bg-brand-hover hover:-translate-y-0.5",
        className
      )}
      {...props}
    >
      {loading ? (
        <>
          <Spinner size="sm" />
          {loadingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  )
}
