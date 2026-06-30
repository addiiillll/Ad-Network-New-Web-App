"use client";

import { CheckCircle2, Clock } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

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
  type,
}: VerificationStatusProps) {
  const router = useRouter();

  if (adminVerified) {
    return (
      <div className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 md:flex-row md:items-center md:justify-between md:p-7">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-brand/30 bg-brand/10 text-brand">
            <CheckCircle2 className="size-6" />
          </span>
          <div>
            <div className="flex items-center gap-3">
              <h3 className="font-display text-xl font-medium text-primary-text">Account verified</h3>
              <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-brand">
                Verified
              </span>
            </div>
            <p className="mt-1.5 max-w-md text-sm leading-6 text-secondary-text">
              Your account has full access to all {type} features and premium inventory.
            </p>
            {adminVerifiedAt ? (
              <p className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-text">
                Verified {new Date(adminVerifiedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </p>
            ) : null}
          </div>
        </div>

        {adminNotes ? (
          <div className="rounded-xl border border-border bg-surface-secondary/50 p-4 md:max-w-xs">
            <p className="eyebrow">Admin note</p>
            <p className="mt-2 text-sm leading-6 text-secondary-text">“{adminNotes}”</p>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-warning/30 bg-warning/[0.06] p-6 lg:flex-row lg:items-center lg:justify-between md:p-7">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-warning/30 bg-warning/10 text-warning">
          <Clock className="size-6" />
        </span>
        <div>
          <div className="flex items-center gap-3">
            <h3 className="font-display text-xl font-medium text-primary-text">Verification in progress</h3>
            <span className="rounded-full border border-warning/30 bg-warning/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-warning">
              Pending
            </span>
          </div>
          <p className="mt-1.5 max-w-xl text-sm leading-6 text-secondary-text">
            Your {type} account is in the verification queue. Reviews typically complete within 24–48 business
            hours — you have limited access until then.
          </p>
        </div>
      </div>

      {type === "publisher" ? (
        <Button
          onClick={() => router.push("/dashboard/publisher/ad-spaces")}
          className="h-11 shrink-0 rounded-full px-6 text-sm font-semibold"
        >
          Set up ad spaces
        </Button>
      ) : null}
    </div>
  );
}
