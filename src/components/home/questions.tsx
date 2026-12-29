import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What do I need to start selling space?",
    answer:
      "A website you own. Verify the domain, create an ad space in the size you want, then paste one snippet into your page or use the WordPress plugin. We review new accounts before ads run.",
  },
  {
    question: "How do I pay for ads?",
    answer:
      "Add money to your AdNet wallet in rupees through Razorpay. Your campaigns draw from that balance as views and clicks are counted.",
  },
  {
    question: "When do publishers get paid?",
    answer:
      "Earnings build up in your balance as ads run. You can request a payout once the balance passes your minimum, which starts at ₹50.",
  },
  {
    question: "How do you deal with fake clicks?",
    answer:
      "Each click is checked for bot traffic and for repeated clicks from the same place. Clicks that fail are marked as fraud, and the advertiser isn't charged for them.",
  },
  {
    question: "Does the highest bid always win?",
    answer:
      "Not always. Price counts the most, but we also weigh how well the campaign suits the site and the visitor's location. A slightly lower bid that fits better can win.",
  },
  {
    question: "What does AdNet cost?",
    answer:
      "Creating an account is free, and there's no setup fee. AdNet keeps a share of what advertisers spend. The final rates will be on the pricing page.",
  },
];

export function Questions() {
  return (
    <section id="faq" className="scroll-mt-[72px] py-28 lg:py-44">
      <div className="page-container grid gap-10 lg:grid-cols-[5fr_7fr]">
        <h2 className="section-title">Good questions</h2>
        <Accordion type="single" collapsible defaultValue={faqs[0].question}>
          {faqs.map((faq) => (
            <AccordionItem key={faq.question} value={faq.question} className="border-border">
              <AccordionTrigger className="items-center gap-6 py-5 text-left text-xl font-semibold tracking-[-0.015em] hover:no-underline">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="max-w-[62ch] pb-6 text-lg leading-relaxed text-secondary-text">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
