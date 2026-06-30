import { ComingSoon } from "@/components/coming-soon";

export const metadata = {
  title: "Status — AdNet",
  description: "Live operational status for the AdNet exchange.",
};

export default function StatusPage() {
  return (
    <ComingSoon
      eyebrow="System status"
      title="All systems routing."
      description="A public status page with uptime and incident history is on the way. The exchange is currently operating normally."
    />
  );
}
