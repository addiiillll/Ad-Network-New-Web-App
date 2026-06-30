"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Loader, Spinner } from "@/components/ui/loader"
import { User, Globe, Bell, CreditCard, Save, AlertTriangle, Trash2 } from "lucide-react"
import DomainVerificationComponent from "@/components/publisher/domain-verification"
import { toast } from "sonner"

interface Category {
  id: string
  name: string
}

interface PublisherSettings {
  name: string
  email: string
  websiteName: string
  websiteUrl: string
  description: string
  categoryId: string
  region: string
  emailNotifications: boolean
  performanceAlerts: boolean
  payoutNotifications: boolean
  payoutMethod: string
  paypalEmail: string
  bankAccount: string
  minimumPayout: number
}

const regions = ["North America", "Europe", "Asia Pacific", "Latin America", "Middle East", "Africa", "Global"]

const inputClass = "h-12 rounded-xl border-border bg-background px-4"

const notifications = [
  { id: "emailNotifications", label: "Email updates", desc: "Important account and system alerts" },
  { id: "performanceAlerts", label: "Performance alerts", desc: "Notify me about significant RPM shifts" },
  { id: "payoutNotifications", label: "Payout notifications", desc: "Confirmations when payouts are sent" },
] as const

const emptySettings: PublisherSettings = {
  name: "",
  email: "",
  websiteName: "",
  websiteUrl: "",
  description: "",
  categoryId: "",
  region: "",
  emailNotifications: true,
  performanceAlerts: true,
  payoutNotifications: true,
  payoutMethod: "paypal",
  paypalEmail: "",
  bankAccount: "",
  minimumPayout: 50,
}

export default function SettingsPage() {
  const { status } = useSession()
  const [settings, setSettings] = useState<PublisherSettings>(emptySettings)
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (status === "authenticated") loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [settingsRes, categoriesRes] = await Promise.all([
        fetch("/api/publisher/settings"),
        fetch("/api/categories?limit=100"),
      ])

      if (categoriesRes.ok) {
        const data = await categoriesRes.json()
        setCategories(data.categories || [])
      }

      if (settingsRes.ok) {
        const data = await settingsRes.json()
        setSettings({ ...emptySettings, ...data.settings })
      } else {
        throw new Error("Failed to load settings")
      }
    } catch (error) {
      console.error("Failed to fetch settings:", error)
      toast.error("Failed to load settings")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      const response = await fetch("/api/publisher/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Failed to save settings")
      toast.success("Settings saved")
    } catch (error: any) {
      console.error("Failed to save settings:", error)
      toast.error(error.message || "Failed to save settings")
    } finally {
      setIsSaving(false)
    }
  }

  const handleInputChange = (field: keyof PublisherSettings, value: any) =>
    setSettings((prev) => ({ ...prev, [field]: value }))

  if (isLoading || status === "loading") {
    return <Loader label="Loading settings" fullscreen />
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Publisher · Settings</span>
          <h1 className="mt-2.5 font-display text-3xl font-medium tracking-tight text-primary-text md:text-4xl">
            Settings
          </h1>
          <p className="mt-1.5 text-sm text-secondary-text">
            Manage your profile, payouts, and notification preferences.
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="h-11 rounded-full px-6 text-sm font-semibold">
          {isSaving ? <Spinner size="sm" /> : <Save className="size-4" />}
          Save changes
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Profile */}
          <Section icon={User} title="Profile" desc="Your personal details">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Full name">
                <Input value={settings.name} onChange={(e) => handleInputChange("name", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Email">
                <Input type="email" value={settings.email} readOnly disabled className={inputClass} />
                <p className="text-xs text-muted-text">Contact support to change your account email.</p>
              </Field>
            </div>
          </Section>

          <DomainVerificationComponent />

          {/* Website */}
          <Section icon={Globe} title="Website" desc="How your inventory is described">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Website name">
                <Input value={settings.websiteName} onChange={(e) => handleInputChange("websiteName", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Website URL">
                <Input type="url" value={settings.websiteUrl} onChange={(e) => handleInputChange("websiteUrl", e.target.value)} className={inputClass} />
              </Field>
            </div>
            <Field label="Description">
              <Textarea
                value={settings.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                rows={4}
                className="resize-none rounded-xl border-border bg-background px-4 py-3"
              />
            </Field>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Category">
                <Select value={settings.categoryId} onValueChange={(v) => handleInputChange("categoryId", v)}>
                  <SelectTrigger className="h-12 rounded-xl border-border bg-background">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Region">
                <Select value={settings.region} onValueChange={(v) => handleInputChange("region", v)}>
                  <SelectTrigger className="h-12 rounded-xl border-border bg-background">
                    <SelectValue placeholder="Select a region" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {regions.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </Section>
        </div>

        {/* Side */}
        <div className="space-y-6">
          {/* Payouts */}
          <Section icon={CreditCard} title="Payouts" desc="Where and when you get paid">
            <Field label="Payout method">
              <Select value={settings.payoutMethod} onValueChange={(v) => handleInputChange("payoutMethod", v)}>
                <SelectTrigger className="h-12 rounded-xl border-border bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="bank">Bank transfer</SelectItem>
                  <SelectItem value="stripe">Stripe</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Minimum payout">
              <Select value={settings.minimumPayout.toString()} onValueChange={(v) => handleInputChange("minimumPayout", parseInt(v))}>
                <SelectTrigger className="h-12 rounded-xl border-border bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="25">$25.00</SelectItem>
                  <SelectItem value="50">$50.00</SelectItem>
                  <SelectItem value="100">$100.00</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            {settings.payoutMethod === "paypal" ? (
              <Field label="PayPal email">
                <Input type="email" value={settings.paypalEmail} onChange={(e) => handleInputChange("paypalEmail", e.target.value)} className={inputClass} />
              </Field>
            ) : null}
            {settings.payoutMethod === "bank" ? (
              <Field label="Bank account">
                <Input value={settings.bankAccount} onChange={(e) => handleInputChange("bankAccount", e.target.value)} className={inputClass} />
              </Field>
            ) : null}
          </Section>

          {/* Notifications */}
          <Section icon={Bell} title="Notifications" desc="Choose what we email you about">
            <div className="space-y-5">
              {notifications.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-primary-text">{item.label}</p>
                    <p className="mt-0.5 text-xs text-muted-text">{item.desc}</p>
                  </div>
                  <Switch
                    checked={settings[item.id]}
                    onCheckedChange={(checked) => handleInputChange(item.id, checked)}
                  />
                </div>
              ))}
            </div>
          </Section>

          {/* Danger zone */}
          <section className="rounded-2xl border border-danger/30 bg-danger/[0.05] p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl border border-danger/30 bg-danger/10 text-danger">
                <AlertTriangle className="size-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-medium text-primary-text">Danger zone</h2>
                <p className="text-xs text-muted-text">Irreversible actions</p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-6 text-secondary-text">
              Deleting your account permanently removes your revenue history, domain reputation, and ad units. This
              cannot be undone.
            </p>
            <Button variant="destructive" className="mt-5 h-11 w-full rounded-full text-sm font-semibold">
              <Trash2 className="size-4" />
              Delete account
            </Button>
          </section>
        </div>
      </div>
    </div>
  )
}

function Section({
  icon: Icon,
  title,
  desc,
  children,
}: {
  icon: React.ElementType
  title: string
  desc: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-6 md:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-background text-brand">
          <Icon className="size-5" />
        </span>
        <div>
          <h2 className="font-display text-lg font-medium text-primary-text">{title}</h2>
          <p className="text-xs text-muted-text">{desc}</p>
        </div>
      </div>
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-primary-text">{label}</Label>
      {children}
    </div>
  )
}
