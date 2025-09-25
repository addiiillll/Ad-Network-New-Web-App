"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Building2, Target, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";

interface Advertiser {
  id: string;
  name: string;
  email: string;
  companyName: string;
  website: string | null;
  industry: string;
  balance: number;
  adminVerified: boolean;
  adminVerifiedAt: Date | null;
  campaignsCount: number;
  activeCampaigns: number;
  totalBudget: number;
  createdAt: Date;
}

export default function AdminAdvertisersPage() {
  const [advertisers, setAdvertisers] = useState<Advertiser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [verified, setVerified] = useState("");
  const [industry, setIndustry] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchAdvertisers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        ...(search && { search }),
        ...(verified && { verified }),
        ...(industry && { industry })
      });

      const response = await fetch(`/api/admin/advertisers?${params}`);
      const data = await response.json();

      if (response.ok) {
        setAdvertisers(data.advertisers);
        setTotalPages(data.pagination.totalPages);
      }
    } catch (error) {
      console.error("Failed to fetch advertisers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvertisers();
  }, [page, search, verified, industry]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <div className="flex-1 space-y-12 p-8 pt-6">
      <div>
        <h1 className="text-4xl sm:text-5xl lg:text-5xl font-light tracking-tight leading-tight text-foreground mb-8">
          Advertisers <span className="text-balance">Management</span>
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Manage and monitor all advertisers on the platform.
        </p>
      </div>

      {/* Filters */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-xl font-medium text-foreground">Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search advertisers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={verified} onValueChange={setVerified}>
              <SelectTrigger>
                <SelectValue placeholder="Verification Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="true">Verified</SelectItem>
                <SelectItem value="false">Pending</SelectItem>
              </SelectContent>
            </Select>
            <Select value={industry} onValueChange={setIndustry}>
              <SelectTrigger>
                <SelectValue placeholder="Industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Industries</SelectItem>
                <SelectItem value="Technology">Technology</SelectItem>
                <SelectItem value="E-commerce">E-commerce</SelectItem>
                <SelectItem value="Finance">Finance</SelectItem>
                <SelectItem value="Healthcare">Healthcare</SelectItem>
                <SelectItem value="Education">Education</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Advertisers List */}
      <div className="space-y-4">
        {loading ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">Loading advertisers...</p>
            </CardContent>
          </Card>
        ) : advertisers.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">No advertisers found</p>
            </CardContent>
          </Card>
        ) : (
          advertisers.map((advertiser) => (
            <Card key={advertiser.id} className="border-border/50 hover:border-border transition-colors">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <Building2 className="h-5 w-5 text-muted-foreground" />
                      <h3 className="text-lg font-medium text-foreground">{advertiser.companyName}</h3>
                      {advertiser.adminVerified ? (
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge variant="outline">
                          <XCircle className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground">{advertiser.email}</p>
                    {advertiser.website && (
                      <p className="text-sm text-muted-foreground">{advertiser.website}</p>
                    )}
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      {formatCurrency(advertiser.balance)}
                    </p>
                    <p className="text-xs text-muted-foreground">Balance</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border/30">
                  <div>
                    <p className="text-sm font-medium text-foreground">Industry</p>
                    <p className="text-sm text-muted-foreground">{advertiser.industry}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Campaigns</p>
                    <p className="text-sm text-muted-foreground">
                      {advertiser.activeCampaigns}/{advertiser.campaignsCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Total Budget</p>
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(advertiser.totalBudget)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Joined</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(advertiser.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-border/30">
                  <Button asChild size="sm">
                    <Link href={`/dashboard/admin/advertisers/${advertiser.id}`}>
                      View Details
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}