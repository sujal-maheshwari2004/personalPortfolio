/**
 * Abacus: a standing frame of five rods, six beads on each. The pointer's x
 * splits every rod at once, beads to the left of it packing left and the rest
 * packing right, the rod nearest the pointer first and the others after it in
 * turn on the 700ms lift curve: parallel work, one gesture. At rest the rods
 * hold different counts; the bead at the split of the rod under the pointer
 * is bright. The slider is the stagger, in ms.
 *
 * The pattern: one gesture over parallel items. Tweens, a stagger by rod
 * distance, a hit test on the fixed front plane, paint order bottom rod up.
 */
const { Cam, clamp, facing, fit, prism, proj, rings, seg, tdone, tset, tval, tween, mk, pointer, put, register, disposer, solid } = HL;

const RODS = 5, BEADS = 6, L = 92, BW = 8.2, BH = 9, BD = 9, PITCH = 13, Z0 = 12, GAPB = 0.5;
const REST = [2, 4, 1, 5, 3], REST_ROD = 1;
const ZT = Z0 + (RODS - 1) * PITCH + 10;
// where bead j sits when k beads are packed left
const xAt = (j, k) => (j < k ? 1.5 + j * (BW + GAPB) : L - 1.5 - (BEADS - j) * (BW + GAPB) + GAPB);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const C = Cam(45, 0.5, 2.15);
  fit(C, [[-6, -8, 0], [L + 6, 8, 0], [L + 6, -8, 0], [-6, 8, 0], [-6, -8, ZT + 4], [L + 6, 8, ZT + 4]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const box = (x0, y0, x1, y1, r, b, z0, z1) => { const [o, i] = rings(x0, y0, x1, y1, r, b); put(solid(g), prism(P, front, o, i, z0, z1)); };

  box(-6, -8, L + 6, 8, 3, 1.4, 0, 5);
  box(-6, -6, 0, 6, 1.6, 0.8, 5, ZT);
  const rods = [];
  for (let r = 0; r < RODS; r++) {
    const z = Z0 + r * PITCH;
    mk("path", { d: seg(P(0, 0, z), P(L, 0, z)), class: "nf" }, g);
    const beads = [];
    for (let j = 0; j < BEADS; j++) beads.push({ j, el: solid(mk("g", {}, g)), x: tween(xAt(j, REST[r])), drawn: NaN });
    rods.push({ r, z, k: REST[r], beads });
  }
  box(L, -6, L + 6, 6, 1.6, 0.8, 5, ZT);
  box(-6, -7, L + 6, 7, 2.4, 1.2, ZT, ZT + 4);

  function draw(rod, b, x) {
    if (x === b.drawn) return;
    b.drawn = x;
    const [o, i] = rings(x, -BD / 2, x + BW, BD / 2, 3.6, 1);
    put(b.el, prism(P, front, o, i, rod.z - BH / 2, rod.z + BH / 2));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const rod of rods) for (const b of rod.beads) { draw(rod, b, tval(b.x, now)); if (!tdone(b.x, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  let lit = null;
  function light(rod) {
    const b = rod ? rod.beads[clamp(rod.k - 1, 0, BEADS - 1)] : null;
    if (b === lit) return;
    if (lit) lit.el.sil.classList.remove("hi");
    if (b) b.el.sil.classList.add("hi");
    lit = b;
  }
  light(rods[REST_ROD]);

  // the front plane y = 0 never moves: a screen point on it, as world (x, z)
  const o = P(0, 0, 0), ex = P(1, 0, 0), ez = P(0, 0, 1);
  const ax = [ex[0] - o[0], ex[1] - o[1]], az = [ez[0] - o[0], ez[1] - o[1]], det = ax[0] * az[1] - ax[1] * az[0];
  const onFront = ([sx, sy]) => { const qx = sx - o[0], qy = sy - o[1]; return [(qx * az[1] - qy * az[0]) / det, (ax[0] * qy - ax[1] * qx) / det]; };

  let state = "rest";
  function setSplit(k, a) {
    const key = a < 0 ? "rest" : k + ":" + a;
    if (key === state) return;
    state = key;
    const now = performance.now(), from = a < 0 ? REST_ROD : a;
    for (const rod of rods) {
      rod.k = a < 0 ? REST[rod.r] : k;
      for (const b of rod.beads) tset(b.x, xAt(b.j, rod.k), now, Math.abs(rod.r - from) * stag);
    }
    light(rods[a < 0 ? REST_ROD : a]);
    read.textContent = a < 0 ? "rest" : `rod ${a + 1} · ${k}|${BEADS - k}`;
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => {
      const [x, z] = onFront(p);
      setSplit(clamp(Math.round((x / L) * BEADS), 0, BEADS), clamp(Math.round((z - Z0) / PITCH), 0, RODS - 1));
    },
    leave: () => setSplit(0, -1),
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "abacus",
  means: "An abacus: the pointer splits the beads on every rod at once, the nearest rod first, the others in turn.",
  rules: [1, 2, 6, 8],
  range: [0, 40, 80],
  mount,
});
