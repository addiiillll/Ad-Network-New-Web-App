import { ComingSoon } from "@/components/coming-soon";

export const metadata = {
  title: "Privacy — AdNet",
  description: "How AdNet handles data across the exchange.",
};

export default function PrivacyPage() {
  return (
    <ComingSoon
      eyebrow="Privacy"
      title="Privacy, written plainly."
      description="Our full privacy policy is being finalized. We'll publish a clear, readable version here — no dark patterns, no fine-print surprises."
    />
  );
}
