import { cn } from "@/lib/utils"

const sizeMap = {
  sm: "size-4 border-2",
  md: "size-6 border-2",
  lg: "size-9 border-[3px]",
} as const

type SpinnerSize = keyof typeof sizeMap

/**
 * Brand ring spinner — hairline muted track with a fresh leaf-green head.
 * `.animate-spin` is exempt from the global reduced-motion kill-switch, so it
 * keeps turning. Use this for inline loading states (buttons, refresh icons).
 */
export function Spinner({
  size = "md",
  className,
}: {
  size?: SpinnerSize
  className?: string
}) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        "inline-block shrink-0 animate-spin rounded-full border-border border-t-brand",
        sizeMap[size],
        className
      )}
    />
  )
}

/**
 * The single, app-wide loading state — a centered brand spinner with a mono
 * eyebrow label. Use everywhere a page/section is fetching (auth, onboarding,
 * dashboards). Pass `label={null}` to hide the caption.
 */
export function Loader({
  label = "Loading",
  size = "lg",
  className,
  fullscreen = false,
}: {
  label?: string | null
  size?: SpinnerSize
  className?: string
  fullscreen?: boolean
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center gap-3.5 text-secondary-text",
        fullscreen ? "min-h-[60vh]" : "h-64",
        className
      )}
    >
      <Spinner size={size} />
      {label ? <span className="eyebrow">{label}</span> : null}
    </div>
  )
}
