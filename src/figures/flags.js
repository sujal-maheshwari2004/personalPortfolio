/**
 * Flags: a floor of tiles cut into one slab, six of them carrying a folded warning
 * flag where something once went wrong. The pointer is projected onto the
 * tiles, which never move, and each flag stands up by its distance to it, on
 * its own spring: a warning before the step, not after. At rest one flag is
 * half raised and bright. The slider is the warning's reach, in tiles.
 *
 * The pattern: a continuous field. Springs, a falloff by distance, a hit test
 * on a fixed plane, paint order diagonal by diagonal from the far corner.
 */
const { Cam, facing, fit, poly, prism, proj, rad, ringAt, rings, rrect, seg, unproj, spring, stepS, mk, pointer, put, register, disposer, solid } = HL;

const COLS = 5, ROWS = 4, PITCH = 23, FOOT = 19, TH = 3.5, PB = 4, L = 32, PL = 14, PW = 14;
const W = COLS * PITCH, D = ROWS * PITCH;
// [col, row, rest angle in degrees]
const FLAGS = [[1, 2, 42], [3, 1, 9], [3, 3, 12], [2, 3, 6], [4, 2, 8], [2, 1, 7]];

/** A cosine bowl: 1 at the pointer to a floor of .09 at the reach and beyond. */
const falloff = (u) => (u >= 1 ? 0.09 : 0.09 + 0.91 * (0.5 + 0.5 * Math.cos(Math.PI * u)));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.75);
  fit(C, [[-5, -5, -PB], [W + 5, D + 5, -PB], [W + 5, -5, -PB], [-5, D + 5, -PB], [0, 0, TH + L], [W, 0, TH + L]], 200, 166);
  const P = proj(C), front = facing(C);
  let R = value, over = null;

  const g = mk("g", {}, svg);
  const [pr, pi] = rings(-5, -5, W + 5, D + 5, 7, 2);
  put(solid(g), prism(P, front, pr, pi, -PB, TH));

  const flags = [];
  for (let s = 0; s <= COLS + ROWS - 2; s++) for (let c = 0; c < COLS; c++) {
    const r = s - c;
    if (r < 0 || r >= ROWS) continue;
    const x0 = c * PITCH + (PITCH - FOOT) / 2, y0 = r * PITCH + (PITCH - FOOT) / 2;
    // the tiles are seams cut into one slab: quiet, so the flags carry the drawing
    const tile = { g: mk("g", {}, g) };
    mk("path", { d: poly(ringAt(P, rrect(x0, y0, x0 + FOOT, y0 + FOOT, 2.4, 3), TH)), class: "nf lo" }, tile.g);
    const f = FLAGS.find((q) => q[0] === c && q[1] === r);
    if (!f) continue;
    // folded toward the far neighbour (-x), the pennant toward -y: whatever it lies over was painted first
    const pole = mk("path", { class: "nf sil" }, tile.g), pennant = mk("path", { class: "sil" }, tile.g);
    flags.push({ c, r, bx: x0 + FOOT - 2.5, by: y0 + FOOT / 2, rest: f[2], sp: spring(f[2], { eps: 0.05 }), pole, pennant, drawn: NaN });
  }

  function draw(f) {
    const a = f.sp.x;
    if (a === f.drawn) return;
    f.drawn = a;
    const dx = -Math.cos(rad(a)), dz = Math.sin(rad(a));
    const at = (t, side) => P(f.bx + dx * t, f.by - side, TH + dz * t);
    f.pole.setAttribute("d", seg(at(0, 0), at(L, 0)));
    f.pennant.setAttribute("d", poly([at(L, 0), at(L - PL, 0), at(L - PL / 2, PW)]));
  }

  const restMark = flags.reduce((a, b) => (b.rest > a.rest ? b : a));
  let lit = null;
  function light(f) {
    if (f === lit) return;
    for (const e of flags) e.pennant.classList.toggle("hi", e === f);
    lit = f;
  }
  light(restMark);

  const B = register(stage, (dt) => {
    let m = false;
    for (const f of flags) { if (stepS(f.sp, dt)) m = true; draw(f); }
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    if (!over) {
      for (const f of flags) f.sp.t = f.rest;
      light(restMark);
      read.textContent = "rest";
    } else {
      let near = flags[0], best = Infinity;
      for (const f of flags) {
        const d = Math.hypot((f.c + 0.5) * PITCH - over[0], (f.r + 0.5) * PITCH - over[1]);
        f.sp.t = 90 * falloff(d / (R * PITCH));
        if (d < best) { best = d; near = f; }
      }
      light(near);
      const c = Math.min(COLS - 1, Math.max(0, Math.floor(over[0] / PITCH)));
      const r = Math.min(ROWS - 1, Math.max(0, Math.floor(over[1] / PITCH)));
      read.textContent = `${best < R * PITCH * 0.42 ? "warn" : "tile"} ${c + 1}·${r + 1}`;
    }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], TH); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "flags",
  means: "A floor of tiles with folded flags where things went wrong: they stand up as the pointer comes near.",
  rules: [1, 3, 5, 6],
  range: [1.4, 2.2, 3.4],
  mount,
});
