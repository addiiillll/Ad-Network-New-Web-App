import { ComingSoon } from "@/components/coming-soon";

export const metadata = {
  title: "Contact sales | AdNet",
  description: "Talk to the AdNet team about publisher supply and advertiser demand.",
};

export default function ContactPage() {
  return (
    <ComingSoon
      title="Talk to us"
      description="A contact form is on the way. For now, create an account and our team will reach out while you set up."
    />
  );
}
