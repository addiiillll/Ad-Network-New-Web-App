import Link from "next/link";
import { IconArrowLeft } from "@tabler/icons-react";

import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";

export function ComingSoon({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <main className="bg-background text-primary-text">
      <section className="relative flex min-h-[80vh] items-center overflow-hidden pt-28">
        <div className="hero-spotlight pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="flow-grid-soft pointer-events-none absolute inset-0 opacity-60"
          aria-hidden="true"
        />
        <div className="page-container relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[11px] uppercase tracking-[0.24em] text-muted-text">
              {eyebrow}
            </span>
            <h1 className="mt-5 font-display text-4xl font-medium leading-[1.04] tracking-tight text-primary-text text-balance sm:text-6xl">
              {title}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-secondary-text sm:text-lg">
              {description}
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild className="h-12 rounded-full px-6 text-base font-semibold">
                <Link href="/auth/signup">Get started</Link>
              </Button>
              <Button asChild variant="ghost" className="h-12 rounded-full px-5 text-base">
                <Link href="/">
                  <IconArrowLeft className="size-5" stroke={1.75} />
                  Back home
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
