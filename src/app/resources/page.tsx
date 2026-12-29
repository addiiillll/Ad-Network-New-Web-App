import { ComingSoon } from "@/components/coming-soon";

export const metadata = {
  title: "Resources | AdNet",
  description: "Guides, product updates, and documentation for the AdNet exchange.",
};

export default function ResourcesPage() {
  return (
    <ComingSoon
      title="Guides are on the way"
      description="We're writing setup guides for publishers and advertisers. Until then, the integration steps are inside your dashboard."
    />
  );
}
