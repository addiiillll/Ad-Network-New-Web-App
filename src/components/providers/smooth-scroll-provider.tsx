"use client";

import * as React from "react";
import Lenis from "lenis";

/** Eased wheel scrolling for the public pages. The app itself (dashboard, sign-in, onboarding) scrolls natively. */
export function SmoothScrollProvider({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  React.useEffect(() => {
    if (!enabled) {
      return;
    }

    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!isDesktop || reduceMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (time) => 1 - Math.pow(1 - time, 3),
      smoothWheel: true,
      syncTouch: false,
    });

    let frame = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };

    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [enabled]);

  return children;
}
