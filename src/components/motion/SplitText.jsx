import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { animate, splitText, stagger, utils } from "animejs";
import { cn } from "@/lib/utils";

/**
 * Per-letter cascade on anime.js's native splitText: chars rise out of
 * word-level clip masks with a stagger when the element enters the
 * viewport. The library handles accessibility (original text preserved
 * for screen readers) and re-splitting on resize. Plays once; fails
 * visible; renders plain text under reduced motion.
 */
export default function SplitText({ text, className, as: Tag = "span", delay = 0, ...props }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;

    const splitter = splitText(el, {
      words: { wrap: true },
      chars: true,
      accessible: true,
    });
    utils.set(splitter.chars, { translateY: "115%" });
    el.style.visibility = "visible";

    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      io.disconnect();
      animate(splitter.chars, {
        translateY: ["115%", "0%"],
        rotate: [6, 0],
        delay: stagger(26, { start: delay }),
        duration: 800,
        ease: "outExpo",
      });
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) play();
      },
      { threshold: 0.25 }
    );
    io.observe(el);

    // fail-open: whatever happens, the text is readable within 2.5s
    const t = setTimeout(() => {
      if (played) return;
      played = true;
      io.disconnect();
      utils.set(splitter.chars, { translateY: "0%" });
    }, 2500);

    return () => {
      io.disconnect();
      clearTimeout(t);
      splitter.revert();
    };
  }, [reduce, delay, text]);

  return (
    <Tag
      ref={ref}
      className={cn("inline-block", className)}
      // hidden only until the effect splits + offsets the chars (same tick
      // as first paint); reduced motion never hides
      style={reduce ? undefined : { visibility: "hidden" }}
      {...props}
    >
      {text}
    </Tag>
  );
}
