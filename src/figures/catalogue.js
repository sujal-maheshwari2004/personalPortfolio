/**
 * Catalogue: a card-catalogue cabinet, four drawers across and three down, on
 * a plinth under a cap. The pointer is projected onto the cabinet's front,
 * which never moves, and each drawer slides out by its distance to it, on its
 * own spring. At rest two drawers stand half open and one is just ajar; the
 * most open takes the bright edge. The slider is the reach, in drawers.
 *
 * The pattern: a continuous field. Springs, a falloff by distance, a hit test
 * on a fixed plane, and paint order by column, then from the bottom row up.
 */
const { Cam, clamp, facing, fit, poly, prism, proj, rings, rrect, spring, stepS, mk, pointer, put, register, disposer, solid } = HL;

const COLS = 4, ROWS = 3, M = 6, PX = 30, DW = 26, PZ = 21, DH = 17;
const PL = 10, TM = 5, BM = 5, D = 54, LIP = 1.6, OUT = 26, CAP = 4, OH = 2.5;
const W = M * 2 + (COLS - 1) * PX + DW, TOP = PL + TM + (ROWS - 1) * PZ + DH + BM;
// rest: [col, row] -> how far out; row 0 is the top
const REST = { "1,0": 15, "3,1": 8, "0,2": 2.5 };

/** The share of full travel at u reaches from the pointer: 1 → .31 at 42% → .09 beyond. */
const falloff = (u) =>
  u <= 0 ? 1 : u <= 0.417 ? 1 - (u / 0.417) * 0.6875 : u <= 1 ? 0.3125 - ((u - 0.417) / 0.583) * 0.2185 : 0.094;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.7);
  fit(C, [[-OH, -OH, TOP + CAP], [W + OH, -OH, TOP + CAP], [-OH, D + OH, TOP + CAP], [W - 4, D - 4, 0], [M, D + LIP + OUT, PL + BM], [W - M, D + LIP + OUT, PL + BM]], 200, 166);
  const P = proj(C), front = facing(C);
  let R = value, over = null;

  const g = mk("g", {}, svg);
  // plinth, body, cap: bottom to top, so each covers the one under it
  const [lr, li] = rings(4, 4, W - 4, D - 4, 3, 1.2);
  put(solid(g), prism(P, front, lr, li, 0, PL));
  const [br, bi] = rings(0, 0, W, D, 4, 1.6);
  put(solid(g), prism(P, front, br, bi, PL, TOP));

  // the slots, drawn on the front before any drawer
  const onFace = (y) => (ring) => poly(ring.map((q) => P(q.u, y, q.v)));
  const face = onFace(D);
  const drawers = [];
  for (let c = 0; c < COLS; c++) for (let r = ROWS - 1; r >= 0; r--) {
    const x0 = M + c * PX, z1 = TOP - TM - r * PZ, z0 = z1 - DH;
    mk("path", { d: face(rrect(x0 - 1.3, z0 - 1.3, x0 + DW + 1.3, z1 + 1.3, 2.2, 4)), class: "nf lo" }, g);
    drawers.push({ c, r, x0, z0, z1, rest: REST[c + "," + r] || 0 });
  }
  // the drawers: by column, then from the bottom row up (nearer is painted later)
  for (const d of drawers) {
    d.sp = spring(d.rest, { eps: 0.04 });
    d.el = solid(mk("g", {}, g));
    d.label = mk("path", { class: "nf" }, d.el.g);
    d.pull = mk("path", { class: "nf" }, d.el.g);
    d.drawn = NaN;
  }
  const [cr, ci] = rings(-OH, -OH, W + OH, D + OH, 5, 1.4);
  put(solid(g), prism(P, front, cr, ci, TOP, TOP + CAP));

  function draw(d) {
    const out = Math.max(0, d.sp.x);
    if (out === d.drawn) return;
    d.drawn = out;
    const yf = D + LIP + out, xc = d.x0 + DW / 2, on = onFace(yf);
    const b = Math.min(1.1, (LIP + out) / 2 - 0.2);
    const [ring, inner] = rings(d.x0, D, d.x0 + DW, yf, 1.6, b);
    put(d.el, prism(P, front, ring, inner, d.z0, d.z1));
    d.label.setAttribute("d", on(rrect(xc - 6, d.z1 - 7.5, xc + 6, d.z1 - 3, 1, 3)));
    d.pull.setAttribute("d", on(rrect(xc - 4.5, d.z0 + 3, xc + 4.5, d.z0 + 6.5, 1.7, 3)));
  }

  // the bright edge: on the drawer chosen, or the one most open at rest
  const restMark = drawers.reduce((a, b) => (b.rest > a.rest ? b : a));
  let lit = null;
  function light(d) {
    if (d === lit) return;
    for (const e of drawers) { const on = e === d; e.el.sil.classList.toggle("hi", on); e.label.classList.toggle("hi", on); }
    lit = d;
  }
  light(restMark);

  const B = register(stage, (dt) => {
    let m = false;
    for (const d of drawers) { if (stepS(d.sp, dt)) m = true; draw(d); }
    return m;
  });
  bag.add(B.unregister);

  // the front plane y = D never moves: the screen point there, as world (x, z)
  const o = P(0, D, 0), ex = P(1, D, 0), ez = P(0, D, 1);
  const ax = [ex[0] - o[0], ex[1] - o[1]], az = [ez[0] - o[0], ez[1] - o[1]], det = ax[0] * az[1] - ax[1] * az[0];
  const onFront = ([sx, sy]) => {
    const qx = sx - o[0], qy = sy - o[1];
    return [(qx * az[1] - qy * az[0]) / det, (ax[0] * qy - ax[1] * qx) / det];
  };

  function retarget() {
    if (!over) {
      for (const d of drawers) d.sp.t = d.rest;
      light(restMark);
      read.textContent = "rest";
    } else {
      for (const d of drawers) {
        const dx = d.x0 + DW / 2 - over[0], dz = (d.z0 + d.z1) / 2 - over[1];
        d.sp.t = OUT * falloff(Math.hypot(dx, dz) / (R * PX));
      }
      const c = clamp(Math.floor((over[0] - M + (PX - DW) / 2) / PX), 0, COLS - 1);
      const r = clamp(Math.floor((TOP - TM + (PZ - DH) / 2 - over[1]) / PZ), 0, ROWS - 1);
      light(drawers.find((d) => d.c === c && d.r === r));
      read.textContent = `drawer ${c + 1}·${r + 1}`;
    }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = onFront(p); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "catalogue",
  means: "A card catalogue: the drawers nearest the pointer slide out, the farther the less.",
  rules: [1, 3, 5, 6],
  range: [1, 1.6, 2.6],
  mount,
});
