import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

const EASE = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

/**
 * Editorial numbered section header:
 *   (0N) ───────────────────  LABEL
 *   Big Serif Title
 * The rule draws in, the title slides up out of a mask, and the whole
 * block drifts a few px against scroll for depth.
 */
export default function SectionHeader({ number, label, title }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [20, -20]);

  if (reduce) {
    return (
      <div className="mb-12">
        <div className="mb-6 flex items-center gap-4">
          <span className="font-mono text-xs text-subtle">({number})</span>
          <span className="h-px flex-1 bg-border" />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            {label}
          </span>
        </div>
        <h2 className="font-serif text-[clamp(44px,7vw,80px)] font-normal leading-[0.92] tracking-[-0.01em] text-foreground">
          {title}
        </h2>
      </div>
    );
  }

  return (
    <div ref={ref} className="mb-12">
      <motion.div
        style={{ y: drift }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.5, margin: "-40px" }}
      >
        <div className="mb-6 flex items-center gap-4">
          <motion.span variants={fadeUp} className="font-mono text-xs text-subtle">
            ({number})
          </motion.span>
          <motion.span
            variants={{
              hidden: { scaleX: 0 },
              visible: { scaleX: 1, transition: { duration: 0.8, ease: EASE, delay: 0.05 } },
            }}
            className="h-px flex-1 origin-left bg-border"
          />
          <motion.span
            variants={fadeUp}
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground"
          >
            {label}
          </motion.span>
        </div>
        <div className="overflow-hidden pb-[0.1em]">
          <motion.h2
            variants={{
              hidden: { y: "110%" },
              visible: { y: 0, transition: { duration: 0.8, ease: EASE, delay: 0.15 } },
            }}
            className="font-serif text-[clamp(44px,7vw,80px)] font-normal leading-[0.92] tracking-[-0.01em] text-foreground"
          >
            {title}
          </motion.h2>
        </div>
      </motion.div>
    </div>
  );
}
