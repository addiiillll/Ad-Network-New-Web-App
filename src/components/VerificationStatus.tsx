"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle, Clock, Globe } from "lucide-react";
import { useRouter } from "next/navigation";

interface VerificationStatusProps {
  adminVerified: boolean;
  adminVerifiedAt?: Date | null;
  adminNotes?: string | null;
  type: "publisher" | "advertiser";
}

export function VerificationStatus({ 
  adminVerified, 
  adminVerifiedAt, 
  adminNotes, 
  type 
}: VerificationStatusProps) {
  const router = useRouter();
  if (adminVerified) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-green-800">
            <CheckCircle className="h-5 w-5" />
            Account Verified
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-green-700">
            Your {type} account has been verified by our admin team.
            {adminVerifiedAt && (
              <span className="block text-xs text-green-600 mt-1">
                Verified on {new Date(adminVerifiedAt).toLocaleDateString()}
              </span>
            )}
          </p>
          {adminNotes && (
            <div className="mt-2 p-2 bg-green-100 rounded text-xs text-green-700">
              <strong>Admin Notes:</strong> {adminNotes}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-orange-200 bg-orange-50 dark:border-orange-400 dark:bg-orange-300/70">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-50">
          <Clock className="h-5 w-5" />
          Pending Verification
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-orange-700 dark:text-orange-50">
          Your {type} account is pending admin verification. 
          {type === "publisher" 
            ? " You cannot create ad spaces until verified."
            : " You cannot create campaigns until verified."
          }
        </p>
        <div className="flex items-center gap-2 mt-3">
          <Badge variant="outline" className="text-orange-700 border-orange-300 dark:text-red-200 dark:border-orange-50">
            <AlertCircle className="h-3 w-3 mr-1" />
            Verification Required
          </Badge>
          {type === "publisher" && (
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => router.push('/dashboard/publisher/ad-spaces')}
              className="ml-2"
            >
              <Globe className="h-3 w-3 mr-1" />
              Setup Domain Verification
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}