import { stack, extra } from "../data";
import { motion } from "motion/react";
import Reveal, { RevealGroup, revealItem } from "@/components/motion/Reveal";
import Marquee from "@/components/motion/Marquee";
import SectionHeader from "@/components/SectionHeader";

const allSkills = Array.from(new Set(Object.values(stack).flat()));

export default function Stack() {
  return (
    <section id="stack" className="relative z-10 px-6 pb-14 pt-28">
      <div className="mx-auto max-w-[1100px]">
        <SectionHeader number="03" label="Tools of the trade" title="Stack" />

        {/* marquee ribbon, framed top & bottom like a ticker tape */}
        <Reveal className="relative mb-14 overflow-hidden border-y border-border py-3">
          <Marquee duration={45}>
            {allSkills.map((s) => (
              <span
                key={s}
                className="mx-3 font-mono text-[12px] uppercase tracking-[0.1em] text-muted-foreground"
              >
                {s}
                <span className="ml-6 text-subtle">/</span>
              </span>
            ))}
          </Marquee>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent" />
        </Reveal>

        <RevealGroup
          className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 lg:grid-cols-5"
          stagger={0.08}
        >
          {Object.entries(stack).map(([category, items], i) => (
            <motion.div key={category} variants={revealItem}>
              <div className="mb-4 flex items-center gap-2 border-b border-border pb-2">
                <span className="font-mono text-[10px] text-subtle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-foreground">
                  {category}
                </h3>
              </div>
              <ul className="space-y-1.5 font-mono text-[12px] text-muted-foreground">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </motion.div>
          ))}
        </RevealGroup>

        <RevealGroup
          className="mt-14 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-8"
          stagger={0.06}
        >
          {extra.map((item) => (
            <motion.div
              key={item}
              variants={revealItem}
              className="flex items-center gap-2.5 text-[14px] font-light text-muted-foreground"
            >
              <span className="font-mono text-[11px] text-subtle">✦</span>
              {item}
            </motion.div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
