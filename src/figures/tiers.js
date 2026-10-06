/**
 * Tiers: a task taken apart into levels, four plates stacked like a pyramid,
 * holding four, three, two and one agent blocks, with dashed edges from each
 * agent to the one it feeds above. The pointer's x parts the levels, on a
 * spring; its y picks a level, whose plate takes the bright edge. At rest the
 * stack is slightly parted and the top, the output, is bright. The slider is
 * the widest the levels part.
 *
 * The pattern: scrub and pick. A spring for the gap, a pick against the
 * target pose, guides painted between the level they leave and the plate they
 * reach.
 */
const { Cam, clamp, facing, fit, prism, proj, rings, seg, spring, stepS, mk, pointer, put, register, disposer, solid } = HL;

const PT = 3, BH = 9, BS = 12, REST = 5;
// each level: plate half-size, and its blocks' centres
const LEVELS = [
  { h: 32, b: [[-11, -11], [11, -11], [-11, 11], [11, 11]] },
  { h: 26, b: [[-15, 0], [0, 0], [15, 0]] },
  { h: 19, b: [[-8, 0], [8, 0]] },
  { h: 12, b: [[0, 0]] },
];
const STEP = PT + BH;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let gmax = value;
  const C = Cam(45, 0.5, 2.35);
  const top = 3 * (STEP + 20) + STEP;
  fit(C, [[-32, -32, 0], [32, 32, 0], [32, -32, 0], [-32, 32, 0], [-12, -12, top], [12, 12, top]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const levels = LEVELS.map((L, k) => {
    const grp = mk("g", {}, g);
    const plate = solid(grp);
    const blocks = L.b.map(() => solid(grp));
    const edges = k < LEVELS.length - 1 ? mk("path", { class: "nf dash" }, grp) : null;
    return { ...L, k, plate, blocks, edges };
  });
  const gap = spring(REST, { eps: 0.03 });
  const zOf = (k, gp) => k * (STEP + gp);

  let drawn = NaN;
  function draw() {
    const gp = gap.x;
    if (gp === drawn) return;
    drawn = gp;
    for (const L of levels) {
      const z = zOf(L.k, gp), [pr, pi] = rings(-L.h, -L.h, L.h, L.h, 4, 1.4);
      put(L.plate, prism(P, front, pr, pi, z, z + PT));
      // blocks back to front on the plate
      const order = L.b.map((c, i) => [c, i]).sort((a, b) => a[0][0] + a[0][1] - (b[0][0] + b[0][1]));
      order.forEach(([c], n) => {
        const [br, bi] = rings(c[0] - BS / 2, c[1] - BS / 2, c[0] + BS / 2, c[1] + BS / 2, 2.4, 1);
        put(L.blocks[n], prism(P, front, br, bi, z + PT, z + STEP));
      });
      // each agent's edge up to the one it feeds: drawn above its own level, before the next plate
      if (L.edges) {
        const up = levels[L.k + 1], z1 = zOf(L.k + 1, gp);
        L.edges.setAttribute("d", L.b.map((c, i) => seg(P(c[0], c[1], z + STEP), P(...up.b[i % up.b.length], z1))).join(""));
      }
    }
  }

  let lit = null;
  function light(k) {
    if (k === lit) return;
    levels.forEach((L) => L.plate.sil.classList.toggle("hi", L.k === k));
    lit = k;
  }
  light(3);

  const B = register(stage, (dt) => { const m = stepS(gap, dt); draw(); return m; });
  bag.add(B.unregister);

  // x across the stage parts the levels; y picks the nearest level in the pose the gap is heading for
  function move([x, y]) {
    gap.t = REST + (gmax - REST) * clamp((x - 90) / 220, 0, 1);
    let k = 0, best = 1e9;
    levels.forEach((L) => { const d = Math.abs(P(0, 0, zOf(L.k, gap.t) + STEP / 2)[1] - y); if (d < best) { best = d; k = L.k; } });
    light(k);
    read.textContent = `level ${k + 1} · ${LEVELS[k].b.length}`;
    B.wake();
  }

  bag.add(pointer(stage, {
    move,
    leave: () => { gap.t = REST; light(3); read.textContent = "rest"; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { gmax = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "tiers",
  means: "A task in levels of agents, joined by their edges: the pointer parts the levels and picks one.",
  rules: [1, 3, 6, 8],
  range: [8, 14, 20],
  mount,
});
