import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { animate, stagger } from "animejs";
import { cn } from "@/lib/utils";

/**
 * Per-letter cascade driven by anime.js: letters start below a mask and
 * rise in with a stagger + slight rotation when the element enters the
 * viewport. Plays once. Renders plain text under reduced motion.
 */
export default function SplitText({ text, className, as: Tag = "span", delay = 0, ...props }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const played = useRef(false);

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || played.current) return;
        played.current = true;
        io.disconnect();
        animate(el.querySelectorAll("[data-letter]"), {
          translateY: ["115%", "0%"],
          rotate: [6, 0],
          delay: stagger(26, { start: delay }),
          duration: 800,
          ease: "outExpo",
        });
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    // fail-open: if the cascade hasn't played by now (missed observer,
    // library error), snap the letters visible — the name always shows
    const t = setTimeout(() => {
      if (played.current) return;
      played.current = true;
      io.disconnect();
      el.querySelectorAll("[data-letter]").forEach((n) => {
        n.style.transform = "none";
      });
    }, 2500);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, [reduce, delay]);

  if (reduce) {
    return (
      <Tag className={className} {...props}>
        {text}
      </Tag>
    );
  }

  const words = text.split(" ");

  return (
    <Tag ref={ref} aria-label={text} className={cn("inline-block", className)} {...props}>
      {words.map((word, wi) => (
        <span key={wi} aria-hidden>
          {wi > 0 && " "}
          {/* mask: padding keeps descenders un-clipped once letters land */}
          <span className="inline-flex overflow-hidden pb-[0.12em] -mb-[0.12em]">
            {[...word].map((ch, ci) => (
              <span
                key={ci}
                data-letter
                className="inline-block origin-bottom-left will-change-transform"
                // Tailwind v4 translate-* uses the CSS `translate` property,
                // which anime.js does not drive — initial offset must live on
                // `transform` so the animation actually moves the letters.
                style={{ transform: "translateY(115%)" }}
              >
                {ch}
              </span>
            ))}
          </span>
        </span>
      ))}
    </Tag>
  );
}
