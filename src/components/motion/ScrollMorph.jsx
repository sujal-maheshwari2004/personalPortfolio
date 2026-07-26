import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useTransform, useMotionValueEvent } from "motion/react";
import { animate, createTimeline, svg, utils } from "animejs";

/**
 * The hero's living centerpiece (a nod to animejs.com): a large line-art
 * glyph behind the name whose morphing is scrubbed by scroll — the anime.js
 * timeline is seeked from scroll progress, so scrolling drives the shape
 * forward and back through its forms. Breathes (slow scale pulse) and
 * rotates while idle. Mount inside the hero with its scroll progress.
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

const glyphFrame =
  "pointer-events-none absolute right-[2%] top-1/2 z-[1] hidden -translate-y-1/2 md:block";

export default function ScrollMorph({ progress }) {
  const reduce = useReducedMotion();
  const pathRef = useRef(null);
  const targetsRef = useRef([]);
  const tlRef = useRef(null);
  const parallax = useTransform(progress, [0, 1], [0, -90]);

  useEffect(() => {
    if (reduce || !pathRef.current) return;

    // birth: the glyph draws its own outline on arrival, then hands its
    // stroke back so morphing isn't fighting the dash pattern
    const [drawable] = svg.createDrawable(pathRef.current);
    const draw = animate(drawable, {
      draw: ["0 0", "0 1"],
      duration: 1600,
      ease: "inOut(2)",
      onComplete: () => utils.set(pathRef.current, { strokeDasharray: "none" }),
    });

    const tl = createTimeline({
      autoplay: false,
      defaults: { ease: "inOut(2)", duration: 800 },
    });
    SHAPES.forEach((_, i) => {
      if (i === 0) return;
      tl.add(pathRef.current, { d: svg.morphTo(targetsRef.current[i]) });
    });
    tlRef.current = tl;
    return () => {
      tlRef.current = null;
      draw.revert();
      tl.revert();
    };
  }, [reduce]);

  useMotionValueEvent(progress, "change", (v) => {
    const tl = tlRef.current;
    if (tl) tl.seek(Math.min(1, Math.max(0, v)) * tl.duration);
  });

  const glyph = (spin) => (
    <svg
      viewBox="0 0 200 200"
      className={spin ? "size-[52vmin] animate-spin [animation-duration:80s]" : "size-[52vmin]"}
    >
      <path ref={pathRef} d={SHAPES[0]} fill="none" stroke="var(--spot)" strokeWidth="1.25" />
      <defs>
        {SHAPES.map((d, i) => (
          <path key={d} ref={(el) => (targetsRef.current[i] = el)} d={d} />
        ))}
      </defs>
    </svg>
  );

  if (reduce) {
    return (
      <div aria-hidden className={`${glyphFrame} opacity-25`}>
        {glyph(false)}
      </div>
    );
  }

  return (
    <motion.div style={{ y: parallax }} aria-hidden className={`${glyphFrame} opacity-40`}>
      <div className="[animation:breathe_8s_ease-in-out_infinite]">{glyph(true)}</div>
    </motion.div>
  );
}
