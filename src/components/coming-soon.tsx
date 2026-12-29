import Image from "next/image";
import Link from "next/link";

import { Footer } from "@/components/footer";
import { SellLink, BuyLink } from "@/components/home/cta-links";

export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <main className="bg-background pt-[72px] text-primary-text">
      <section className="page-container pt-4">
        <div className="relative aspect-[728/90] overflow-hidden rounded-md">
          <Image
            src="/images/hero/leaderboard-2.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <h1 className="section-title mt-14 max-w-[16ch] lg:mt-20">{title}</h1>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-secondary-text">{description}</p>
        <div className="mt-8 mb-16 flex flex-wrap items-center gap-3 lg:mb-28">
          <SellLink />
          <BuyLink />
          <Link href="/" className="inline-flex h-12 items-center px-3 font-medium underline underline-offset-4">
            Back to home
          </Link>
        </div>
      </section>
      <Footer />
    </main>
  );
}
