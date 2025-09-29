import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VerificationActions } from "@/components/admin/VerificationActions";
import { formatDistanceToNow } from "date-fns";

async function getPendingVerifications() {
  const [publishers, advertisers] = await Promise.all([
    prisma.publisherProfile.findMany({
      where: { adminVerified: false },
      include: { 
        user: true,
        category: { select: { name: true } }
      },
      orderBy: { createdAt: "desc" }
    }),
    prisma.advertiserProfile.findMany({
      where: { adminVerified: false },
      include: { 
        user: true,
        industry: { select: { name: true } }
      },
      orderBy: { createdAt: "desc" }
    })
  ]);

  return { publishers, advertisers };
}

export default async function VerificationsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/auth/signin");
  }

  const { publishers, advertisers } = await getPendingVerifications();

  return (
    <div className="flex-1 space-y-12 p-8 pt-6">
      <div>
        <h1 className="text-4xl sm:text-5xl lg:text-5xl font-light tracking-tight leading-tight text-foreground mb-8">
          Account <span className="text-balance">Verifications</span>
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Review and approve publisher and advertiser account applications.
        </p>
      </div>

      <Tabs defaultValue="publishers" className="space-y-8">
        <TabsList>
          <TabsTrigger value="publishers">
            Publishers ({publishers.length})
          </TabsTrigger>
          <TabsTrigger value="advertisers">
            Advertisers ({advertisers.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="publishers" className="space-y-4">
          {publishers.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  No pending publisher verifications
                </p>
              </CardContent>
            </Card>
          ) : (
            publishers.map((publisher) => (
              <Card key={publisher.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{publisher.websiteName}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {publisher.user.email}
                      </p>
                    </div>
                    <Badge variant="outline">
                      {formatDistanceToNow(publisher.createdAt)} ago
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Website URL</p>
                      <p className="text-sm text-muted-foreground">
                        {publisher.websiteUrl}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Category</p>
                      <p className="text-sm text-muted-foreground">
                        {publisher.category.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Monthly Traffic</p>
                      <p className="text-sm text-muted-foreground">
                        {publisher.monthlyTraffic.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Region</p>
                      <p className="text-sm text-muted-foreground">
                        {publisher.region}
                      </p>
                    </div>
                  </div>
                  {publisher.description && (
                    <div>
                      <p className="text-sm font-medium">Description</p>
                      <p className="text-sm text-muted-foreground">
                        {publisher.description}
                      </p>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button variant="outline" asChild>
                      <a href={`/dashboard/admin/verifications/${publisher.id}`}>
                        View Details
                      </a>
                    </Button>
                    <VerificationActions 
                      type="publisher" 
                      profileId={publisher.id}
                      userId={publisher.userId}
                    />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="advertisers" className="space-y-4">
          {advertisers.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  No pending advertiser verifications
                </p>
              </CardContent>
            </Card>
          ) : (
            advertisers.map((advertiser) => (
              <Card key={advertiser.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{advertiser.companyName}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {advertiser.user.email}
                      </p>
                    </div>
                    <Badge variant="outline">
                      {formatDistanceToNow(advertiser.createdAt)} ago
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Website</p>
                      <p className="text-sm text-muted-foreground">
                        {advertiser.website || "Not provided"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Industry</p>
                      <p className="text-sm text-muted-foreground">
                        {advertiser.industry.name}
                      </p>
                    </div>
                  </div>
                  {advertiser.description && (
                    <div>
                      <p className="text-sm font-medium">Description</p>
                      <p className="text-sm text-muted-foreground">
                        {advertiser.description}
                      </p>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button variant="outline" asChild>
                      <a href={`/dashboard/admin/verifications/${advertiser.id}`}>
                        View Details
                      </a>
                    </Button>
                    <VerificationActions 
                      type="advertiser" 
                      profileId={advertiser.id}
                      userId={advertiser.userId}
                    />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}