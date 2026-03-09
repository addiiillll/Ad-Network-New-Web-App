"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, Clock, ShieldCheck, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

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
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="overflow-hidden border-emerald-500/20 bg-emerald-500/[0.02] dark:bg-emerald-500/[0.05] backdrop-blur-sm rounded-2xl relative group h-full md:min-h-[160px] flex items-center">
          <div className="absolute top-0 right-0 h-full w-1/3 opacity-[0.08] group-hover:opacity-[0.12] transition-opacity pointer-events-none">
            <ShieldCheck className="absolute top-1/2 -translate-y-1/2 right-12 h-24 w-24 text-emerald-500" />
          </div>

          <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between w-full gap-8 relative z-10">
            <div className="flex items-start gap-5">
              <div className="relative shrink-0">
                <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full opacity-50" />
                <div className="h-14 w-14 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 relative z-10">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-bold text-foreground">Account Verified</h3>
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-none hover:bg-emerald-500/20 text-[10px] uppercase font-bold tracking-widest px-2.5 py-1">Verified</Badge>
                </div>
                <p className="text-sm text-muted-foreground max-w-md font-medium leading-relaxed">
                  Success! Your account has been fully verified. You now have full access to all {type} features and premium inventory.
                </p>
                {adminVerifiedAt && (
                  <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest pt-1 flex items-center gap-2">
                    <div className="h-1 w-1 rounded-full bg-emerald-500/40" />
                    Verified on {new Date(adminVerifiedAt).toLocaleDateString("en-US", { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                )}
              </div>
            </div>

            {adminNotes && (
              <div className="md:max-w-sm w-full bg-emerald-500/5 rounded-2xl border border-emerald-500/10 p-4 relative overflow-hidden group/note">
                <div className="absolute top-0 right-0 p-2 opacity-10 group-hover/note:scale-110 transition-transform">
                  <ShieldCheck className="h-8 w-8 text-emerald-600" />
                </div>
                <p className="text-[10px] font-bold uppercase text-emerald-600/70 mb-1.5 tracking-widest">Administrative Feedback</p>
                <p className="text-sm text-emerald-800/80 dark:text-emerald-400 font-medium italic relative z-10">"{adminNotes}"</p>
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="overflow-hidden border-amber-500/20 bg-amber-500/[0.02] dark:bg-amber-500/[0.05] backdrop-blur-sm rounded-2xl relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/[0.03] to-transparent pointer-events-none" />

        <div className="p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="relative shrink-0"
            >
              <div className="absolute inset-0 bg-amber-500/20 blur-3xl rounded-full opacity-40 animate-pulse" />
              <img
                src="/publisher_verification_illustration_1773046671993.png"
                alt="Verification Pending"
                className="h-28 w-28 md:h-32 md:w-32 object-contain relative z-10 drop-shadow-2xl"
              />
            </motion.div>

            <div className="space-y-2 max-w-xl">
              <div className="flex flex-col md:flex-row items-center md:items-baseline gap-3">
                <h3 className="text-xl md:text-2xl font-bold text-foreground">Verification in Progress</h3>
                <Badge className="bg-amber-500/10 text-amber-500 border-none hover:bg-amber-500/20 text-[10px] uppercase font-bold tracking-widest px-2.5 py-1">Pending Review</Badge>
              </div>
              <p className="text-sm md:text-base text-muted-foreground font-medium leading-relaxed">
                Your <span className="text-amber-600 dark:text-amber-400 font-bold uppercase tracking-tight">{type}</span> account is currently in our secure verification queue. Our team typically completes reviews within 24-48 business hours.
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground bg-muted/30 px-3 py-1.5 rounded-full border border-border/40">
                  <Clock className="h-3.5 w-3.5 text-amber-500" />
                  Speeding up queue...
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-amber-600/80 dark:text-amber-400 bg-amber-500/5 px-3 py-1.5 rounded-full border border-amber-500/10">
                  <Zap className="h-3.5 w-3.5 fill-amber-500/20" />
                  Priority Handling
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 shrink-0 min-w-[200px]">
            <div className="flex items-center justify-center gap-2 text-[10px] font-bold uppercase text-amber-600/70 tracking-widest mb-1">
              <AlertCircle className="h-3 w-3" />
              Limited Access Mode
            </div>
            {type === "publisher" && (
              <Button
                className="w-full rounded-xl font-bold text-sm h-12 bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/20 transition-all group"
                onClick={() => router.push('/dashboard/publisher/ad-spaces')}
              >
                Start Inventory Setup
              </Button>
            )}
            <Button variant="ghost" className="text-[10px] font-bold uppercase tracking-widest h-8 text-muted-foreground hover:bg-muted/30">
              Why verify?
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
