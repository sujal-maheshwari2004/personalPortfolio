import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { animate, svg } from "animejs";

/**
 * Scroll-morphing centerpiece (a nod to animejs.com): a fixed line-art
 * glyph in the right margin that morphs into a new geometric form each
 * time a section crosses the viewport center, slowly spinning throughout.
 * Desktop (xl+) only; hidden under reduced motion.
 */
const SHAPES = [
  // compass star
  "M100 10 L120 80 L190 100 L120 120 L100 190 L80 120 L10 100 L80 80 Z",
  // blob
  "M100 25 C160 15 185 70 175 110 C165 155 130 185 90 178 C45 170 15 130 25 85 C33 45 55 32 100 25 Z",
  // diamond
  "M100 15 L185 100 L100 185 L15 100 Z",
  // hexagon
  "M100 15 L173 57 L173 143 L100 185 L27 143 L27 57 Z",
  // circle
  "M100 20 A80 80 0 1 1 99.9 20 Z",
  // cross
  "M75 15 H125 V75 H185 V125 H125 V185 H75 V125 H15 V75 H75 Z",
];

export default function ScrollMorph() {
  const reduce = useReducedMotion();
  const pathRef = useRef(null);
  const targetsRef = useRef([]);
  const current = useRef(0);

  useEffect(() => {
    if (reduce) return;
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const idx = sections.indexOf(e.target) % SHAPES.length;
          if (idx === current.current || !pathRef.current) return;
          current.current = idx;
          animate(pathRef.current, {
            d: svg.morphTo(targetsRef.current[idx]),
            duration: 900,
            ease: "inOut(3)",
          });
        });
      },
      // fire when a section occupies the middle band of the viewport
      { rootMargin: "-45% 0px -45% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [reduce]);

  if (reduce) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-[2vw] top-1/2 z-30 hidden -translate-y-1/2 2xl:block print:hidden"
    >
      <svg
        viewBox="0 0 200 200"
        className="size-[18vmin] animate-spin opacity-30 [animation-duration:90s]"
      >
        <path ref={pathRef} d={SHAPES[0]} fill="none" stroke="var(--spot)" strokeWidth="1.5" />
        <defs>
          {SHAPES.map((d, i) => (
            <path key={d} ref={(el) => (targetsRef.current[i] = el)} d={d} />
          ))}
        </defs>
      </svg>
    </div>
  );
}
