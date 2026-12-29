import { ComingSoon } from "@/components/coming-soon";

export const metadata = {
  title: "Pricing | AdNet",
  description: "Transparent marketplace pricing for the AdNet exchange.",
};

export default function PricingPage() {
  return (
    <ComingSoon
      title="Pricing is on the way"
      description="Creating an account is free, and there's no setup fee. AdNet keeps a share of what advertisers spend, and we'll publish the exact rates here."
    />
  );
}
