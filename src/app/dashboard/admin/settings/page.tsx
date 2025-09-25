import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, Shield, Database } from "lucide-react";

export default async function AdminSettingsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/auth/signin");
  }

  return (
    <div className="flex-1 space-y-12 p-8 pt-6">
      <div>
        <h1 className="text-4xl sm:text-5xl lg:text-5xl font-light tracking-tight leading-tight text-foreground mb-8">
          Admin <span className="text-balance">Settings</span>
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          Configure platform settings and monitor system status.
        </p>
      </div>
      
      <div className="grid gap-8 md:grid-cols-2">
        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-xl font-medium text-foreground">
              <Shield className="h-6 w-6" />
              Platform Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="platform-name">Platform Name</Label>
              <Input id="platform-name" defaultValue="Ad Network Platform" />
            </div>
            <div>
              <Label htmlFor="admin-email">Admin Email</Label>
              <Input id="admin-email" defaultValue={session.user.email || ""} />
            </div>
            <Button size="lg" className="px-8 py-4 text-lg font-medium">Save Changes</Button>
          </CardContent>
        </Card>

        <Card className="border-border/50 hover:border-border transition-colors">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-xl font-medium text-foreground">
              <Database className="h-6 w-6" />
              System Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-foreground">Database Status</span>
              <span className="text-green-600 font-medium">Connected</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground">Cache Status</span>
              <span className="text-green-600 font-medium">Active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground">API Status</span>
              <span className="text-green-600 font-medium">Operational</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}