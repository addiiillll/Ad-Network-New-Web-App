"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface CampaignApprovalActionsProps {
  campaignId: string;
  campaignName: string;
}

export function CampaignApprovalActions({ campaignId, campaignName }: CampaignApprovalActionsProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [notes, setNotes] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [action, setAction] = useState<"approve" | "reject">("approve");
  const router = useRouter();

  const handleCampaignAction = async (approved: boolean) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/approve-campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId,
          approved,
          notes
        })
      });

      if (!response.ok) throw new Error("Failed to update campaign");

      toast.success(`Campaign ${approved ? "approved" : "rejected"} successfully`);
      setShowDialog(false);
      setNotes("");
      router.refresh();
    } catch (error) {
      toast.error("Failed to update campaign");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogTrigger asChild>
          <Button 
            size="sm" 
            onClick={() => setAction("approve")}
            className="bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Approve
          </Button>
        </DialogTrigger>
        <DialogTrigger asChild>
          <Button 
            size="sm" 
            variant="destructive"
            onClick={() => setAction("reject")}
          >
            <XCircle className="h-4 w-4 mr-1" />
            Reject
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {action === "approve" ? "Approve" : "Reject"} Campaign
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Campaign: <strong>{campaignName}</strong>
            </p>
            <div>
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={`Add notes about this ${action}...`}
                rows={3}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button 
                variant="outline" 
                onClick={() => setShowDialog(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={() => handleCampaignAction(action === "approve")}
                disabled={isLoading}
                variant={action === "approve" ? "default" : "destructive"}
              >
                {isLoading ? "Processing..." : `${action === "approve" ? "Approve" : "Reject"}`}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}