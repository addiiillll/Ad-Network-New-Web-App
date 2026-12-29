"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

/** Uncovers a picture from the bottom the first time it scrolls into view, like a slot being filled. */
export function Wipe({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial="covered"
      whileInView="open"
      viewport={{ once: true, amount: 0.25 }}
      className={className}
    >
      <motion.div
        className="relative size-full"
        variants={
          reduce
            ? undefined
            : { covered: { clipPath: "inset(100% 0 0 0)" }, open: { clipPath: "inset(0% 0 0 0)" } }
        }
        transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1], delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
