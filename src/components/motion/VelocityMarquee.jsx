import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { cn } from "@/lib/utils";

function wrap(min, max, v) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

/**
 * Giant outline-text band whose drift speed and skew react to scroll
 * velocity. Scroll fast and it whips; scroll up and it reverses.
 * Static single row under reduced motion.
 */
export default function VelocityMarquee({
  text = "Sujal Maheshwari — AI Engineer",
  baseVelocity = 2,
  className,
}) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [-1500, 0, 1500], [-4, 1, 4], { clamp: false });
  const skewX = useTransform(smooth, [-1500, 1500], [-8, 8]);
  // 4 identical copies; wrapping by one copy's width (-25%) loops seamlessly
  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    let moveBy = dir.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    moveBy += dir.current * moveBy * Math.abs(f);
    baseX.set(baseX.get() + moveBy);
  });

  const row = (
    <span
      className="mr-10 font-serif text-[clamp(64px,11vw,150px)] leading-none tracking-[-0.01em] text-transparent"
      style={{ WebkitTextStroke: "1px var(--subtle)" }}
    >
      {text}&nbsp;&mdash;
    </span>
  );

  if (reduce) {
    return (
      <div
        aria-hidden
        className={cn("overflow-hidden whitespace-nowrap py-8 opacity-40", className)}
      >
        {row}
      </div>
    );
  }

  return (
    <div
      aria-hidden
      className={cn("relative overflow-hidden whitespace-nowrap py-8 opacity-40", className)}
    >
      <motion.div
        style={{ x, skewX }}
        className="flex w-max whitespace-nowrap will-change-transform"
      >
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="flex shrink-0">
            {row}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
