import { Footer } from "@/components/footer";
import { BothSides } from "@/components/home/both-sides";
import { Closing } from "@/components/home/closing";
import { SellLink } from "@/components/home/cta-links";
import { Hero } from "@/components/home/hero";
import { HowASlotSells } from "@/components/home/how-a-slot-sells";
import { Questions } from "@/components/home/questions";
import { Reach } from "@/components/home/reach";
import { SizeChart } from "@/components/home/size-chart";

export default function Home() {
  return (
    <main className="overflow-x-clip bg-background text-primary-text">
      <Hero />
      <HowASlotSells />

      <section id="publishers" className="scroll-mt-[72px] pt-24 lg:pt-36">
        <div className="page-container">
          <h2 className="section-title max-w-[17ch]">Got a gap on your page? It has a size.</h2>
          <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-secondary-text">
            Pick any standard format, paste one snippet, and advertisers can bid for it. There&apos;s a
            WordPress plugin too.
          </p>
          <SellLink className="mt-8" />
          <div className="mt-14 lg:mt-20">
            <SizeChart />
          </div>
        </div>
      </section>

      <Reach />
      <BothSides />
      <Questions />
      <Closing />
      <Footer />
    </main>
  );
}
