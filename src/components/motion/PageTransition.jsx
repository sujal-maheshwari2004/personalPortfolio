import { useEffect, useRef, useState } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1];

/**
 * Freezes the outlet from its first render so the exiting page keeps
 * showing its old content while AnimatePresence plays it out.
 */
function FrozenOutlet() {
  const outlet = useOutlet();
  const [frozen] = useState(outlet);
  return frozen;
}

/**
 * Route-change page choreography: old page slips away, new page rises in.
 * Timed to hand off under <RouteCurtain/>'s cover. Renders a plain outlet
 * under reduced motion.
 */
export default function PageTransition() {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();

  if (reduce) return <FrozenOutlet key={pathname} />;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.3, delay: 0.1, ease: EASE } }}
        exit={{ opacity: 0.6, y: -16, transition: { duration: 0.3, ease: "easeIn" } }}
      >
        <FrozenOutlet />
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Brand curtain that wipes over route changes: covers by ~300ms, holds while
 * the page swaps and scroll resets, lifts by ~900ms. Mount once in Layout,
 * outside the route Suspense boundary so lazy chunks never eat it.
 */
export function RouteCurtain() {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const first = useRef(true);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!reduce) setRun((n) => n + 1);
  }, [pathname, reduce]);

  if (!run) return null;

  return (
    <motion.div
      key={run}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[200] flex items-center justify-center bg-spot"
      initial={{ y: "100%" }}
      animate={{ y: ["100%", "0%", "0%", "-101%"] }}
      transition={{
        duration: 0.9,
        times: [0, 0.33, 0.55, 1],
        ease: ["easeOut", "linear", "easeIn"],
      }}
      onAnimationComplete={() => setRun(0)}
    >
      <motion.span
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: [0, 1, 1, 0], scale: 1 }}
        transition={{ duration: 0.9, times: [0.1, 0.35, 0.6, 0.85] }}
        className="font-serif text-5xl text-background"
      >
        SM<span className="opacity-70">.</span>
      </motion.span>
    </motion.div>
  );
}
