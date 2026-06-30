import { ComingSoon } from "@/components/coming-soon";

export const metadata = {
  title: "Contact sales — AdNet",
  description: "Talk to the AdNet team about publisher supply and advertiser demand.",
};

export default function ContactPage() {
  return (
    <ComingSoon
      eyebrow="Contact sales"
      title="Let's connect supply and demand."
      description="A full contact experience is coming soon. For now, create an account and our team will reach out as you set up your first routes."
    />
  );
}
