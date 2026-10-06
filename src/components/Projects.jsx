import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { projects } from "../data";
import { RevealGroup, revealItem } from "@/components/motion/Reveal";
import SectionHeader from "@/components/SectionHeader";
import { hasCaseStudy } from "@/lib/content";
import { cn } from "@/lib/utils";
import Figure from "@/components/Figure";

const WIDE = "col-span-12 md:col-span-6";
const FULL = "col-span-12";
const THIRD = "col-span-12 sm:col-span-6 lg:col-span-4";

// Visual order + sizing for the bento (data order in data.js is irrelevant).
// Each project's Hairline figure (src/figures/<figure>.js) is its own object and gesture.
const layout = [
  { name: "DriftGuard", span: WIDE, figure: "flags" },
  { name: "ToolStore", span: WIDE, figure: "sockets" },
  { name: "Sentinel", span: THIRD, figure: "lighthouse" },
  { name: "Coven", span: THIRD, figure: "tiers" },
  { name: "Bot Street", span: THIRD, figure: "coins" },
  { name: "Librarian Series", span: FULL, figure: "sorts" },
  { name: "librarian-press", span: WIDE, figure: "press" },
  { name: "Mafia A2A", span: WIDE, figure: "table" },
  { name: "PeakPulse", span: WIDE, figure: "seesaw" },
  { name: "NewsCheck", span: WIDE, figure: "reels" },
];

function ProjLink({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group/link inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-spot"
    >
      {children}
      <ArrowUpRight className="size-3.5 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
    </a>
  );
}

function ProjectCard({ project, span, index, figure }) {
  const navigate = useNavigate();
  if (!project) return null;
  const study = project.slug && hasCaseStudy(project.slug);

  return (
    <motion.div variants={revealItem} className={cn("min-w-0", span)}>
      <div
        data-card
        tabIndex={0}
        role="group"
        aria-label={project.name}
        onKeyDown={(e) => {
          if (study && e.key === "Enter" && e.target.dataset?.card !== undefined) {
            navigate(`/work/${project.slug}`);
          }
        }}
        className={cn(
          "@container group relative flex h-full flex-col border-t border-border pb-10 pt-6 outline-none transition-colors duration-300 hover:border-foreground/40 focus-visible:border-spot",
          // full width: text on the left, the figure on the right
          span === FULL && "md:grid md:grid-cols-[1fr_400px] md:items-start md:gap-x-12"
        )}
      >
        <Figure
          name={figure}
          label={`fig. ${index}`}
          className={cn(
            "mb-5",
            span === FULL && "md:col-start-2 md:row-span-9 md:row-start-1 md:mb-0"
          )}
        />
        <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">
          {project.category}
        </p>

        {study ? (
          <Link
            to={`/work/${project.slug}`}
            className="w-fit font-serif text-[22px] font-normal leading-none text-foreground transition-colors hover:text-spot @min-[22rem]:text-[26px]"
          >
            {project.name}
          </Link>
        ) : (
          <h3 className="font-serif text-[22px] font-normal leading-none text-foreground @min-[22rem]:text-[26px]">
            {project.name}
          </h3>
        )}
        <p className="mb-4 mt-3 text-[13.5px] font-light leading-[1.6] text-muted-foreground">
          {project.description}
        </p>

        {project.models && (
          <div className="mb-4">
            {project.models.map((m) => (
              <div
                key={m.name}
                className="flex items-center justify-between border-b border-border py-2 last:border-none"
              >
                <div>
                  <span className="block font-mono text-[11px] text-foreground">{m.name}</span>
                  <span className="block font-mono text-[10px] text-subtle">{m.detail}</span>
                </div>
                <span
                  className={cn(
                    "font-mono text-[9px] uppercase tracking-wider",
                    m.live ? "text-foreground" : "text-subtle"
                  )}
                >
                  {m.live ? "live" : "soon"}
                </span>
              </div>
            ))}
          </div>
        )}

        {project.hf && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {project.hf.map((h) => (
              <a
                key={h.label}
                href={h.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-spot"
              >
                🤗 {h.label}
              </a>
            ))}
          </div>
        )}

        <p className="mb-5 font-mono text-[10px] uppercase tracking-wider text-subtle">
          {project.tags.join(" · ")}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2">
          {study && (
            <Link
              to={`/work/${project.slug}`}
              className="group/cs inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-foreground transition-colors hover:text-spot"
            >
              Case study
              <ArrowRight className="size-3.5 transition-transform group-hover/cs:translate-x-0.5" />
            </Link>
          )}
          <ProjLink href={project.github}>GitHub</ProjLink>
          {project.live && <ProjLink href={project.live}>Live</ProjLink>}
          {project.pypi && <ProjLink href={project.pypi}>PyPI</ProjLink>}
          {project.docs && <ProjLink href={project.docs}>Docs</ProjLink>}
        </div>
      </div>
    </motion.div>
  );
}

export default function Projects() {
  const byName = (n) => projects.find((p) => p.name === n);

  // Roving keyboard navigation across the bento (arrows + j/k).
  function onGridKeyDown(e) {
    const keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "j", "k"];
    if (!keys.includes(e.key)) return;
    const cards = Array.from(e.currentTarget.querySelectorAll("[data-card]"));
    const idx = cards.indexOf(document.activeElement);
    if (idx === -1) return;
    e.preventDefault();
    const fwd = e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "j";
    const next = cards[(idx + (fwd ? 1 : -1) + cards.length) % cards.length];
    next?.focus();
  }

  return (
    <section id="projects" className="relative z-10 bg-secondary px-6 py-28">
      <div className="mx-auto max-w-[1100px]">
        <SectionHeader number="02" label="What I build" title="Selected Work" />

        <RevealGroup
          className="grid grid-cols-12 gap-x-10"
          stagger={0.07}
          amount={0.05}
          onKeyDown={onGridKeyDown}
        >
          {layout.map((item, i) => (
            <ProjectCard
              key={item.name}
              project={byName(item.name)}
              span={item.span}
              figure={item.figure}
              index={String(i + 1).padStart(2, "0")}
            />
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
