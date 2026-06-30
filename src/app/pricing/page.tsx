import { ComingSoon } from "@/components/coming-soon";

export const metadata = {
  title: "Pricing — AdNet",
  description: "Transparent marketplace pricing for the AdNet exchange.",
};

export default function PricingPage() {
  return (
    <ComingSoon
      eyebrow="Pricing"
      title="Pricing that follows the value routed."
      description="We're finalizing transparent, performance-aligned pricing for publishers and advertisers. In the meantime, create an account to explore the exchange."
    />
  );
}
