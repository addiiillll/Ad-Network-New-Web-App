"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { IconPlayerPauseFilled, IconPlayerPlayFilled } from "@tabler/icons-react";
import { useInView } from "motion/react";

import { cn } from "@/lib/utils";

/**
 * Four IAB formats, drawn to true proportion, that happen to interlock:
 *
 *   300x250 + 300x250 + 970x250 (scaled to 300 wide) = the height of a 300x600,
 *   and a 728x90 spans the pair.
 *
 * One slot is always open. Every few seconds it sells and another one opens.
 */
const GAP = (600 - 250 * 2 - (300 * 250) / 970) / 2;
const WALL_W = 600 + GAP;
const LEADERBOARD_H = (WALL_W * 90) / 728;
const WALL_H = LEADERBOARD_H + GAP + 600;
const BODY_Y = LEADERBOARD_H + GAP;
const RIGHT_X = 300 + GAP;

type Slot = {
  size: string;
  box: [x: number, y: number, w: number, h: number];
  /** Two creatives per slot; the second replaces the first once the slot resells. */
  creatives: [string, string];
  panel: string;
  headline: string;
};

const SLOTS: Slot[] = [
  {
    size: "728 × 90",
    box: [0, 0, WALL_W, LEADERBOARD_H],
    creatives: ["leaderboard-1", "leaderboard-2"],
    panel: "items-center px-[3.5cqw]",
    headline: "text-[6.2cqw]",
  },
  {
    size: "300 × 600",
    box: [0, BODY_Y, 300, 600],
    creatives: ["half-page-1", "half-page-2"],
    panel: "flex-col-reverse p-[6cqw]",
    headline: "text-[19cqw]",
  },
  {
    size: "300 × 250",
    box: [RIGHT_X, BODY_Y, 300, 250],
    creatives: ["rectangle-a-1", "rectangle-a-2"],
    panel: "flex-col-reverse p-[6cqw]",
    headline: "text-[19cqw]",
  },
  {
    size: "970 × 250",
    box: [RIGHT_X, BODY_Y + 250 + GAP, 300, (300 * 250) / 970],
    creatives: ["billboard-1", "billboard-2"],
    panel: "items-end px-[5cqw] py-[4cqw]",
    headline: "text-[10.5cqw]",
  },
  {
    size: "300 × 250",
    box: [RIGHT_X, 600 + BODY_Y - 250, 300, 250],
    creatives: ["rectangle-b-1", "rectangle-b-2"],
    panel: "flex-col-reverse p-[6cqw]",
    headline: "text-[19cqw]",
  },
];

/** The order slots open in, as indexes into SLOTS. Neighbours never go back to back. */
const OPEN_ORDER = [2, 1, 4, 0, 3];
const STEP_MS = 4200;

const pct = (n: number, of: number) => `${(n / of) * 100}%`;

/** How many times the slot at `position` in OPEN_ORDER has sold after `step` moves. */
const timesSold = (position: number, step: number) =>
  Math.floor((step + OPEN_ORDER.length - 1 - position) / OPEN_ORDER.length);

export function HeroWall() {
  const wallRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(wallRef, { amount: 0.3 });
  const [step, setStep] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);

  const running = inView && !paused && !hovered && !focused;

  React.useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      if (!document.hidden) setStep((current) => current + 1);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [running]);

  const openSlot = OPEN_ORDER[step % OPEN_ORDER.length];

  return (
    <div
      className="relative w-full lg:w-[min(50vw,calc((100dvh-112px)*var(--wall-ratio)),860px)]"
      style={{ "--wall-ratio": WALL_W / WALL_H } as React.CSSProperties}
    >
      <div
        ref={wallRef}
        className="relative w-full"
        style={{ aspectRatio: `${WALL_W} / ${WALL_H}` }}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        {SLOTS.map((slot, index) => {
          const position = OPEN_ORDER.indexOf(index);
          const isOpen = index === openSlot;
          const sold = timesSold(position, step);
          const [x, y, w, h] = slot.box;

          return (
            <div
              key={`${slot.size}-${index}`}
              className="@container absolute overflow-hidden rounded-[4px] bg-border"
              style={{
                left: pct(x, WALL_W),
                top: pct(y, WALL_H),
                width: pct(w, WALL_W),
                height: pct(h, WALL_H),
              }}
            >
              {slot.creatives.map((name, creative) => (
                <Image
                  key={name}
                  src={`/images/hero/${name}.jpg`}
                  alt=""
                  fill
                  priority={creative === 0 && position !== 0}
                  sizes={
                    w === 300
                      ? "(min-width: 1024px) 420px, 50vw"
                      : "(min-width: 1024px) 860px, 100vw"
                  }
                  // Swapped while the open panel covers the slot, so the change is never seen.
                  className={cn("object-cover", sold % 2 === creative ? "opacity-100" : "opacity-0")}
                />
              ))}

              {(isOpen || sold > 0) && (
                <Link
                  href="/auth/signup"
                  inert={!isOpen}
                  className={cn(
                    "absolute inset-0 flex justify-between gap-3 bg-open text-on-open hover:no-underline focus-visible:-outline-offset-4 focus-visible:outline-on-open",
                    slot.panel,
                    isOpen ? step > 0 && "animate-slot-open" : "animate-slot-fill"
                  )}
                >
                  <span
                    className={cn(
                      slot.headline,
                      "font-semibold leading-[0.96] tracking-[-0.035em] [font-stretch:108%]"
                    )}
                  >
                    Your ad here
                  </span>
                  <span className="whitespace-nowrap text-sm font-medium leading-none">
                    {slot.size}
                  </span>
                </Link>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setPaused((current) => !current)}
        aria-label={paused ? "Play the ad wall animation" : "Pause the ad wall animation"}
        className="absolute top-full right-0 mt-2 flex size-11 items-center justify-center rounded-[4px] text-secondary-text transition-colors duration-200 hover:text-primary-text focus-visible:outline-primary-text motion-reduce:hidden lg:top-auto lg:right-full lg:bottom-0 lg:mt-0 lg:mr-3"
      >
        {paused ? (
          <IconPlayerPlayFilled className="size-4" />
        ) : (
          <IconPlayerPauseFilled className="size-4" />
        )}
      </button>
    </div>
  );
}
