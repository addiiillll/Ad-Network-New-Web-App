import { ComingSoon } from "@/components/coming-soon";

export const metadata = {
  title: "Resources — AdNet",
  description: "Guides, product updates, and documentation for the AdNet exchange.",
};

export default function ResourcesPage() {
  return (
    <ComingSoon
      eyebrow="Resources"
      title="Guides for running a serious exchange."
      description="Exchange playbooks, integration docs, and product updates are on the way. Start with the platform and we'll bring the reading material to you."
    />
  );
}
