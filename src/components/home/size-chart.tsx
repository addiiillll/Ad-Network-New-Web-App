"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** labelX moves a size's label left when its own corner is crossed by a neighbour's outline. */
const SIZES: { w: number; h: number; name: string; place: string; labelX?: number }[] = [
  { w: 970, h: 250, name: "Billboard", place: "Across the top of a page, under the menu." },
  { w: 728, h: 90, name: "Leaderboard", place: "Above the headline, or between sections." },
  { w: 468, h: 60, name: "Banner", place: "Inside narrow layouts and older templates." },
  { w: 336, h: 280, labelX: 234, name: "Large rectangle", place: "Inside an article, where the text pauses." },
  { w: 300, h: 250, labelX: 234, name: "Medium rectangle", place: "Inside an article or a sidebar, on any screen." },
  { w: 300, h: 600, name: "Half page", place: "In a sidebar, beside a long read." },
  { w: 240, h: 400, name: "Vertical rectangle", place: "In a slim sidebar." },
  { w: 160, h: 600, name: "Wide skyscraper", place: "Down the edge of a page." },
  { w: 320, h: 100, labelX: 234, name: "Large mobile banner", place: "At the top of the page on a phone." },
];

const labelX = (size: (typeof SIZES)[number]) => size.labelX ?? size.w - 8;

/** Ad formats nested from one corner at true scale, the way paper sizes are drawn. */
export function SizeChart() {
  const [selected, setSelected] = React.useState(4);
  const current = SIZES[selected];

  return (
    <div className="relative">
      <svg
        viewBox="-1 -1 972 602"
        className="block w-full"
        role="img"
        aria-label={`Ad sizes drawn to scale. Highlighted: ${current.name}, ${current.w} by ${current.h} pixels.`}
      >
        {SIZES.map((size, index) => (
          <rect
            key={`${size.w}x${size.h}`}
            width={size.w}
            height={size.h}
            onPointerEnter={() => setSelected(index)}
            className={cn("stroke-primary-text/45", index === selected ? "fill-open" : "fill-transparent")}
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {/* Redrawn on top so the chosen outline is never hidden by a neighbour. */}
        <rect
          width={current.w}
          height={current.h}
          className="pointer-events-none fill-none stroke-primary-text"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        {SIZES.map((size) => (
          <text
            key={`${size.w}x${size.h}`}
            x={labelX(size)}
            y={size.h - 9}
            textAnchor="end"
            className={cn(
              "pointer-events-none hidden text-[13px] font-medium md:block",
              // Labels sitting on the yellow block switch to the dark-on-yellow ink.
              labelX(size) <= current.w && size.h - 9 <= current.h ? "fill-on-open" : "fill-secondary-text"
            )}
          >
            {size.w} × {size.h}
          </text>
        ))}
      </svg>

      <div className="mt-6 md:absolute md:right-0 md:bottom-0 md:mt-0 md:w-[60%]">
        <p className="font-display text-3xl font-semibold leading-tight lg:text-5xl" aria-live="polite">
          {current.name}
        </p>
        <p className="mt-2 text-lg text-secondary-text">{current.place}</p>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Choose an ad size">
          {SIZES.map((size, index) => (
            <button
              key={`${size.w}x${size.h}`}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className={cn(
                "h-11 rounded-md border px-3 text-sm font-medium transition-colors duration-150 lg:h-9",
                index === selected
                  ? "border-open bg-open text-on-open"
                  : "border-border text-secondary-text hover:border-primary-text hover:text-primary-text"
              )}
            >
              {size.w} × {size.h}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
