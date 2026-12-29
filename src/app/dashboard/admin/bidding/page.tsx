"use client"

import { useCallback, useEffect, useState } from "react"
import { RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface BiddingData {
  stats: {
    totalImpressions: number
    totalClicks: number
    ctr: number
    averageCPC: number
  }
  topCampaigns: Array<{
    id: string
    name: string
    impressions: number
    clicks: number
    conversions: number
    cost: number
    ctr: number
  }>
}

export default function AdminBiddingPage() {
  const [data, setData] = useState<BiddingData | null>(null)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true)
      setError("")
      const response = await fetch("/api/admin/dashboard")
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || "Could not load bidding results")
      setData(result)
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not load bidding results")
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  if (isLoading && !data) return <Loader label="Loading bidding results" fullscreen />

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-primary-text md:text-4xl">Bidding</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-secondary-text">
            What campaigns have won in the auction so far.
          </p>
        </div>
        <Button variant="outline" onClick={loadData} disabled={isLoading}>
          <RefreshCw className="size-4" />
          Refresh
        </Button>
      </div>

      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}

      {data ? (
        <>
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Metric label="Impressions" value={formatNumber(data.stats.totalImpressions)} />
            <Metric label="Clicks" value={formatNumber(data.stats.totalClicks)} />
            <Metric label="Click-through rate" value={`${data.stats.ctr.toFixed(2)}%`} />
            <Metric label="Average cost per click" value={formatCurrency(data.stats.averageCPC)} />
          </dl>

          <section className="rounded-2xl border border-border bg-surface">
            <header className="border-b border-border px-6 py-5">
              <h2 className="font-display text-base font-semibold text-primary-text">Active campaigns</h2>
              <p className="mt-0.5 text-xs text-muted-text">Most impressions first</p>
            </header>
            {data.topCampaigns.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-6">Campaign</TableHead>
                    <TableHead className="px-6 text-right">Impressions</TableHead>
                    <TableHead className="px-6 text-right">Clicks</TableHead>
                    <TableHead className="px-6 text-right">Click-through rate</TableHead>
                    <TableHead className="px-6 text-right">Conversions</TableHead>
                    <TableHead className="px-6 text-right">Spend</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.topCampaigns.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell className="px-6 py-4 font-medium text-primary-text">{campaign.name}</TableCell>
                      <TableCell className="px-6 text-right">{formatNumber(campaign.impressions)}</TableCell>
                      <TableCell className="px-6 text-right">{formatNumber(campaign.clicks)}</TableCell>
                      <TableCell className="px-6 text-right">{campaign.ctr.toFixed(2)}%</TableCell>
                      <TableCell className="px-6 text-right">{formatNumber(campaign.conversions)}</TableCell>
                      <TableCell className="px-6 text-right">{formatCurrency(campaign.cost)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="px-6 py-12 text-center text-sm text-muted-text">No campaigns are active right now.</p>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <dt className="text-sm text-muted-text">{label}</dt>
      <dd className="mt-3 font-display text-3xl font-semibold tracking-tight text-primary-text">{value}</dd>
    </div>
  )
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount)
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN").format(value)
}
