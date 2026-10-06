import { useEffect, useRef, useState } from "react";
import { HL, loadFigure } from "@/lib/hairline";
import { cn } from "@/lib/utils";

/**
 * A Hairline figure on a plate: does for the site what the skill's bench does for a
 * figure — makes the stage and svg, hands over a read-out, mounts, and tears down.
 */
export default function Figure({ name, label, className }) {
  const stage = useRef(null);
  const [read, setRead] = useState("rest");

  useEffect(() => {
    const el = stage.current;
    let handle = null;
    let gone = false;
    loadFigure(name)
      .then((fig) => {
        if (gone) return;
        HL.inject(document);
        el.setAttribute("aria-label", fig.means);
        const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, el);
        const out = {
          set textContent(v) {
            setRead(v == null ? "" : String(v));
          },
        };
        handle = fig.mount({ stage: el, svg, read: out }, fig.range[1]);
      })
      .catch((err) => console.error(err));
    return () => {
      gone = true;
      handle?.destroy();
      el.replaceChildren();
    };
  }, [name]);

  return (
    <figure className={cn("relative rounded-xl border border-border pt-8", className)}>
      <figcaption className="pointer-events-none absolute inset-x-4 top-3.5 z-10 flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
        <span>{label}</span>
        <span className="tabular-nums text-muted-foreground">{read}</span>
      </figcaption>
      <div ref={stage} data-hairline={name} role="img" />
    </figure>
  );
}
