"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Globe, Users, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";

interface Publisher {
  id: string;
  name: string;
  email: string;
  websiteName: string;
  websiteUrl: string;
  category: string;
  region: string;
  monthlyTraffic: number;
  balance: number;
  adminVerified: boolean;
  adminVerifiedAt: Date | null;
  isActive: boolean;
  adSpacesCount: number;
  activeAdSpaces: number;
  createdAt: Date;
}

export default function AdminPublishersPage() {
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [verified, setVerified] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPublishers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        ...(search && { search }),
        ...(verified && { verified }),
        ...(category && { category })
      });

      const response = await fetch(`/api/admin/publishers?${params}`);
      const data = await response.json();

      if (response.ok) {
        setPublishers(data.publishers);
        setTotalPages(data.pagination.totalPages);
      }
    } catch (error) {
      console.error("Failed to fetch publishers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublishers();
  }, [page, search, verified, category]);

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
          Publishers <span className="text-balance">Management</span>
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Manage and monitor all publishers on the platform.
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
                placeholder="Search publishers..."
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
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Technology">Technology</SelectItem>
                <SelectItem value="News">News</SelectItem>
                <SelectItem value="Entertainment">Entertainment</SelectItem>
                <SelectItem value="Sports">Sports</SelectItem>
                <SelectItem value="Business">Business</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Publishers List */}
      <div className="space-y-4">
        {loading ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">Loading publishers...</p>
            </CardContent>
          </Card>
        ) : publishers.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">No publishers found</p>
            </CardContent>
          </Card>
        ) : (
          publishers.map((publisher) => (
            <Card key={publisher.id} className="border-border/50 hover:border-border transition-colors">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <Globe className="h-5 w-5 text-muted-foreground" />
                      <h3 className="text-lg font-medium text-foreground">{publisher.websiteName}</h3>
                      {publisher.adminVerified ? (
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
                    <p className="text-muted-foreground">{publisher.email}</p>
                    <p className="text-sm text-muted-foreground">{publisher.websiteUrl}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      {formatCurrency(publisher.balance)}
                    </p>
                    <p className="text-xs text-muted-foreground">Balance</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border/30">
                  <div>
                    <p className="text-sm font-medium text-foreground">Category</p>
                    <p className="text-sm text-muted-foreground">{publisher.category}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Region</p>
                    <p className="text-sm text-muted-foreground">{publisher.region}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Ad Spaces</p>
                    <p className="text-sm text-muted-foreground">
                      {publisher.activeAdSpaces}/{publisher.adSpacesCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Traffic</p>
                    <p className="text-sm text-muted-foreground">
                      {publisher.monthlyTraffic.toLocaleString()}/mo
                    </p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-border/30">
                  <Button asChild size="sm">
                    <Link href={`/dashboard/admin/publishers/${publisher.id}`}>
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