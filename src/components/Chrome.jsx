/**
 * Page chrome shared across the whole site:
 *  - Grain: a fixed film-grain overlay for paper/print texture.
 *  - PageFrame: two faint vertical hairlines framing the content column
 *    (the "ledger" / printed-page feel), drawn behind everything.
 *  - ScrollReadout: instrument-style scroll percentage in the bottom-left.
 */
import { useState } from "react";
import { useScroll, useMotionValueEvent } from "motion/react";

export function ScrollReadout() {
  const { scrollYProgress } = useScroll();
  const [pct, setPct] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setPct(Math.min(100, Math.max(0, Math.round(v * 100))));
  });

  return (
    <div
      aria-hidden
      className="fixed bottom-5 left-5 z-40 hidden font-mono text-[10px] tracking-[0.14em] text-subtle md:block print:hidden"
    >
      SCROLL {String(pct).padStart(3, "0")}%
    </div>
  );
}

export function Grain() {
  return (
    <div
      aria-hidden
      className="bg-grain pointer-events-none fixed inset-0 z-[200] opacity-[0.04] mix-blend-multiply print:hidden dark:opacity-[0.06] dark:mix-blend-soft-light"
    />
  );
}

export function PageFrame() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 hidden md:block print:hidden">
      <div className="mx-auto h-full max-w-[1180px] border-x border-border/70" />
    </div>
  );
}
