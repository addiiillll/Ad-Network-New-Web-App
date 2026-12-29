import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Globe, Building, MapPin, Calendar, User, Mail, Phone } from "lucide-react";
import { VerificationActions } from "@/components/admin/VerificationActions";
import { formatDistanceToNow, format } from "date-fns";
import Link from "next/link";

async function getProfileDetails(id: string) {
  // Try to find as publisher first
  const publisher = await prisma.publisherProfile.findUnique({
    where: { id },
    include: {
      user: true,
      category: { select: { name: true } },
      adSpaces: {
        select: {
          id: true,
          name: true,
          format: true,
          width: true,
          height: true,
          isActive: true,
          createdAt: true
        }
      },
      domainVerification: {
        select: {
          isVerified: true,
          verifiedAt: true
        }
      }
    }
  });

  if (publisher) {
    return { type: 'publisher' as const, profile: publisher };
  }

  // Try to find as advertiser
  const advertiser = await prisma.advertiserProfile.findUnique({
    where: { id },
    include: {
      user: true,
      industry: { select: { name: true } },
      campaigns: {
        select: {
          id: true,
          name: true,
          status: true,
          budget: true,
          createdAt: true
        }
      }
    }
  });

  if (advertiser) {
    return { type: 'advertiser' as const, profile: advertiser };
  }

  return null;
}

async function getLocationDetails(countryId?: string, stateId?: string, cityId?: string) {
  if (!countryId) return null;

  const country = await prisma.country.findUnique({
    where: { id: countryId },
    select: { name: true, code: true }
  });

  let state = null;
  if (stateId) {
    state = await prisma.state.findUnique({
      where: { id: stateId },
      select: { name: true, code: true }
    });
  }

  let city = null;
  if (cityId) {
    city = await prisma.city.findUnique({
      where: { id: cityId },
      select: { name: true, pincode: true }
    });
  }

  return { country, state, city };
}

export default async function VerificationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/auth/signin");
  }

  const result = await getProfileDetails(id);

  if (!result) {
    notFound();
  }

  const { type, profile } = result;
  const location = await getLocationDetails(
    profile.countryId || undefined,
    profile.stateId || undefined,
    profile.cityId || undefined
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-primary-text md:text-4xl">
            {type === 'publisher' ? profile.websiteName : profile.companyName}
          </h1>
          <p className="text-muted-foreground">
            {type === 'publisher' ? 'Publisher' : 'Advertiser'} account
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {type === 'publisher' ? <Globe className="h-5 w-5" /> : <Building className="h-5 w-5" />}
                Basic information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Name</p>
                  <p className="text-base">
                    {type === 'publisher' ? profile.websiteName : profile.companyName}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {type === 'publisher' ? 'Website URL' : 'Company website'}
                  </p>
                  <p className="text-base">
                    {type === 'publisher' ? profile.websiteUrl : (profile.website || 'Not provided')}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {type === 'publisher' ? 'Category' : 'Industry'}
                  </p>
                  <p className="text-base">
                    {type === 'publisher' ? profile.category.name : profile.industry.name}
                  </p>
                </div>
                {type === 'publisher' && (
                  <>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Monthly traffic</p>
                      <p className="text-base">{profile.monthlyTraffic.toLocaleString("en-IN")}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Region</p>
                      <p className="text-base">{profile.region}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">API key</p>
                      <p className="text-base font-mono text-sm">{profile.apiKey}</p>
                    </div>
                  </>
                )}
              </div>
              {profile.description && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Description</p>
                  <p className="text-base">{profile.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Location Information */}
          {location && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {location.country && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Country</p>
                      <p className="text-base">{location.country.name} ({location.country.code})</p>
                    </div>
                  )}
                  {location.state && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">State</p>
                      <p className="text-base">{location.state.name} ({location.state.code})</p>
                    </div>
                  )}
                  {location.city && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">City</p>
                      <p className="text-base">{location.city.name}</p>
                    </div>
                  )}
                  {profile.pincode && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Pincode</p>
                      <p className="text-base">{profile.pincode}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Traffic Analysis (Publishers only) */}
          {type === 'publisher' && (profile.claimedTrafficTier || profile.actualTrafficTier) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Traffic
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Monthly traffic (claimed)</p>
                    <p className="text-base">{profile.monthlyTraffic.toLocaleString("en-IN")}</p>
                    {profile.claimedTrafficTier && (
                      <p className="text-sm text-muted-foreground">Traffic tier: {profile.claimedTrafficTier}</p>
                    )}
                  </div>
                  {profile.actualTrafficTier && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Measured traffic tier</p>
                      <p className="text-base">{profile.actualTrafficTier}</p>
                      <Badge variant={profile.isTrafficVerified ? "default" : "secondary"}>
                        {profile.isTrafficVerified ? "Verified" : "Under review"}
                      </Badge>
                    </div>
                  )}
                  {typeof profile.trafficDiscrepancy === "number" && (
                    <div className="md:col-span-2">
                      <p className="text-sm font-medium text-muted-foreground">Difference from claimed traffic</p>
                      <p className="text-base">
                        {profile.trafficDiscrepancy > 0 ? '+' : ''}{profile.trafficDiscrepancy.toFixed(1)}%
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* User Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Account owner
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Name</p>
                  <p className="text-base">{profile.user.name || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Email</p>
                  <p className="text-base">{profile.user.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Account created</p>
                  <p className="text-base">{format(profile.user.createdAt, 'PPP')}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Profile created</p>
                  <p className="text-base">{format(profile.createdAt, 'PPP')}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Onboarding</p>
                  <Badge variant={profile.user.isOnboarded ? "default" : "secondary"}>
                    {profile.user.isOnboarded ? "Completed" : "Pending"}
                  </Badge>
                </div>
                {type === 'publisher' && (
                  <>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Domain</p>
                      <Badge variant={profile.domainVerification?.isVerified ? "default" : "secondary"}>
                        {profile.domainVerification?.isVerified ? "Verified" : "Not verified"}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Traffic</p>
                      <Badge variant={profile.isTrafficVerified ? "default" : "secondary"}>
                        {profile.isTrafficVerified ? "Verified" : "Pending"}
                      </Badge>
                    </div>
                  </>
                )}
                {profile.user.latitude && profile.user.longitude && (
                  <div className="md:col-span-2">
                    <p className="text-sm font-medium text-muted-foreground">Coordinates</p>
                    <p className="text-base">{profile.user.latitude}, {profile.user.longitude}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Additional Data */}
          {type === 'publisher' && profile.adSpaces.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Ad spaces ({profile.adSpaces.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {profile.adSpaces.map((adSpace) => (
                    <div key={adSpace.id} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{adSpace.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {adSpace.format} · {adSpace.width} × {adSpace.height}
                        </p>
                      </div>
                      <Badge variant={adSpace.isActive ? "default" : "secondary"}>
                        {adSpace.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {type === 'advertiser' && profile.campaigns.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Campaigns ({profile.campaigns.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {profile.campaigns.map((campaign) => (
                    <div key={campaign.id} className="flex justify-between items-center p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{campaign.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Budget: ₹{campaign.budget.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <Badge variant="outline">
                        {campaign.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Verification Status */}
          <Card>
            <CardHeader>
              <CardTitle>Verification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Checked by an admin</span>
                <Badge variant={profile.adminVerified ? "default" : "secondary"}>
                  {profile.adminVerified ? "Verified" : "Pending"}
                </Badge>
              </div>
              {profile.adminVerifiedAt && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Verified on</p>
                  <p className="text-sm">{format(profile.adminVerifiedAt, 'PPP')}</p>
                </div>
              )}
              {profile.adminNotes && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Admin notes</p>
                  <p className="text-sm">{profile.adminNotes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <VerificationActions
                type={type}
                profileId={profile.id}
                userId={profile.userId}
              />
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>At a glance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Account age</span>
                <span className="text-sm font-medium">
                  {formatDistanceToNow(profile.user.createdAt)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Profile age</span>
                <span className="text-sm font-medium">
                  {formatDistanceToNow(profile.createdAt)}
                </span>
              </div>
              {type === 'publisher' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Ad spaces</span>
                    <span className="text-sm font-medium">{profile.adSpaces.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Balance</span>
                    <span className="text-sm font-medium">₹{profile.balance.toFixed(2)}</span>
                  </div>
                </>
              )}
              {type === 'advertiser' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Campaigns</span>
                    <span className="text-sm font-medium">{profile.campaigns.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Balance</span>
                    <span className="text-sm font-medium">₹{profile.balance.toFixed(2)}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}