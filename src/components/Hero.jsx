import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { links, stats } from "../data";
import { Button } from "@/components/ui/button";
import { RevealGroup, revealItem } from "@/components/motion/Reveal";
import NumberTicker from "@/components/motion/NumberTicker";
import SplitText from "@/components/motion/SplitText";
import Magnetic from "@/components/motion/Magnetic";
import Figure from "@/components/Figure";

const secondaryLinks = [
  { label: "Resume", href: links.resume },
  { label: "GitHub", href: links.github },
  { label: "LinkedIn", href: links.linkedin },
  { label: "HuggingFace", href: links.huggingface },
];

export default function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.7], [0, 60]);

  return (
    <section
      ref={ref}
      id="home"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden px-6 pb-24 pt-32"
    >
      <motion.div
        style={reduce ? undefined : { opacity, y }}
        className="relative z-10 mx-auto w-full max-w-[1100px]"
      >
        <RevealGroup stagger={0.1} amount={0.1}>
          <div className="grid items-center gap-x-12 gap-y-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {/* kicker */}
              <motion.div
                variants={revealItem}
                className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground"
              >
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-spot opacity-75" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-spot" />
                </span>
                Open to opportunities — 2026
              </motion.div>

              {/* name: anime.js letter cascade owns this entrance */}
              <h1 className="mt-6 font-serif text-[clamp(60px,9.5vw,124px)] font-normal leading-[0.86] tracking-[-0.02em] text-foreground">
                <SplitText text="Sujal" />
                <br />
                <SplitText text="Maheshwari" className="italic" delay={140} />
              </h1>

              {/* role + statement */}
              <motion.p
                variants={revealItem}
                className="mt-7 max-w-[640px] font-serif text-[clamp(22px,3vw,32px)] leading-[1.25] text-foreground"
              >
                Full-Stack <span className="italic">AI</span> Developer — I build production-grade
                LLM systems, train language models from scratch, and ship agentic infrastructure.
              </motion.p>

              <motion.p
                variants={revealItem}
                className="mt-5 max-w-[520px] text-[15px] font-light leading-[1.7] text-muted-foreground"
              >
                Final-year CS (AI &amp; DS) student turning hard engineering problems into things
                that actually run in production.
              </motion.p>

              {/* actions */}
              <motion.div
                variants={revealItem}
                className="mt-9 flex flex-wrap items-center gap-2.5"
              >
                <Magnetic>
                  <Button asChild className="group rounded-md px-5">
                    <a href={links.portfolio} target="_blank" rel="noreferrer">
                      Portfolio
                      <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </Button>
                </Magnetic>
                {secondaryLinks.map((l) => (
                  <Button
                    key={l.label}
                    asChild
                    variant="outline"
                    className="rounded-md font-mono text-[13px] uppercase tracking-wider transition-transform hover:-translate-y-0.5"
                  >
                    <a href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                    </a>
                  </Button>
                ))}
              </motion.div>
            </div>

            {/* the figure: a card catalogue that answers the pointer */}
            <motion.div
              variants={revealItem}
              className="mx-auto w-full max-w-[420px] lg:col-span-5 lg:max-w-none"
            >
              <Figure name="catalogue" label="fig. 01 — index" />
            </motion.div>
          </div>

          {/* ledger stats */}
          <motion.div
            variants={revealItem}
            className="mt-14 grid grid-cols-2 border-y border-border sm:grid-cols-4"
          >
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`px-5 py-5 ${i !== 0 ? "border-l border-border" : ""} ${
                  i === 2 ? "border-l max-sm:border-l-0" : ""
                } ${i >= 2 ? "max-sm:border-t" : ""}`}
              >
                <div className="font-serif text-[40px] font-normal leading-none text-foreground">
                  <NumberTicker value={Number(s.value)} />
                  <span className="text-subtle">{s.unit}</span>
                </div>
                <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  {s.label}
                </div>
                <div className="mt-0.5 text-[11px] text-subtle">{s.sub}</div>
              </div>
            ))}
          </motion.div>
        </RevealGroup>
      </motion.div>

      <a
        href="#experience"
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle transition-colors hover:text-foreground sm:flex print:hidden"
      >
        <ArrowDown className="size-3.5 animate-bounce" /> scroll
      </a>
    </section>
  );
}
