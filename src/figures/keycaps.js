/**
 * Keycaps: four staggered rows of tapered keycaps in a low case, a spacebar in
 * front and a sculpted profile, the back row tallest. The pointer is projected
 * onto the plane of the keytops, which never moves, and every key presses by
 * its distance to it, on its own spring. At rest a chord is half held down and
 * the homing key's bar is the bright mark. The slider is the reach, in keys.
 *
 * The pattern: a continuous field on parts of different heights. Springs, a
 * falloff by distance, a hit test on one fixed plane, row-major paint order.
 */
const { Cam, clamp, facing, fit, hull, open, poly, prism, proj, ringAt, rings, rrect, run, seg, unproj, spring, stepS, mk, pointer, put, register, disposer, solid } = HL;

const U = 19, CZ = 6, TRAVEL = 4.5, T = 2.8, CM = 7;
const ROWS = [[1, 1, 1, 1, 1, 1, 1.5], [1.5, 1, 1, 1, 1, 1, 1], [1.75, 1, 1, 1, 1, 1.75], [1.25, 1.25, 3.75, 1.25]];
const HEIGHT = [11.5, 10, 9.5, 10], HOME = [2, 3];
// rest: [row, key] -> how far held down, a chord
const REST = { "1,2": 2.6, "2,4": 1.7, "3,2": 1 };
const W = 7.5 * U, D = ROWS.length * U;

/** A palm, not a fingertip: a cosine bowl from 1 at the pointer to a floor of .09 at the reach and beyond. */
const falloff = (u) => (u >= 1 ? 0.09 : 0.09 + 0.91 * (0.5 + 0.5 * Math.cos(Math.PI * u)));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[-CM, -CM, 0], [W + CM, D + CM, 0], [W + CM, -CM, 0], [-CM, D + CM, 0], [0, 0, CZ + HEIGHT[0]], [W, 0, CZ + HEIGHT[0]]], 200, 166);
  const P = proj(C), front = facing(C);
  let R = value, over = null;

  const g = mk("g", {}, svg);
  const [cr, ci] = rings(-CM, -CM, W + CM, D + CM, 6, 2.2);
  put(solid(g), prism(P, front, cr, ci, 0, CZ));

  // keys, row by row from the back, left to right: nearer is painted later
  const keys = [];
  ROWS.forEach((row, r) => {
    let u = 0;
    row.forEach((w, i) => {
      const x0 = u * U + 1, x1 = (u + w) * U - 1, y0 = r * U + 1, y1 = (r + 1) * U - 1;
      u += w;
      const k = { r, i, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, h: HEIGHT[r], rest: REST[r + "," + i] || 0 };
      k.foot = rrect(x0, y0, x1, y1, 2.6, 4);
      k.top = rrect(x0 + T, y0 + T, x1 - T, y1 - T, 2, 4);
      k.inner = rrect(x0 + T + 1.2, y0 + T + 1.2, x1 - T - 1.2, y1 - T - 1.2, 1.2, 4);
      k.sp = spring(k.rest, { eps: 0.03 });
      k.el = solid(mk("g", {}, g));
      k.drawn = NaN;
      keys.push(k);
    });
  });
  const home = keys.find((k) => k.r === HOME[0] && k.i === HOME[1]);
  const bump = mk("path", { class: "nf hi" }, home.el.g);

  function draw(k) {
    const z1 = CZ + k.h - clamp(k.sp.x, 0, TRAVEL);
    if (z1 === k.drawn) return;
    k.drawn = z1;
    put(k.el, {
      sil: poly(hull(ringAt(P, k.foot, CZ).concat(ringAt(P, k.top, z1)))),
      crease: open(ringAt(P, run(k.inner, front), z1)),
    });
    if (k === home) bump.setAttribute("d", seg(P(k.cx - 2.6, k.cy + 3.4, z1), P(k.cx + 2.6, k.cy + 3.4, z1)));
  }

  let lit;
  function light(k) {
    if (k === lit) return;
    if (lit) lit.el.sil.classList.remove("hi");
    if (k) k.el.sil.classList.add("hi");
    bump.classList.toggle("hi", !k);
    lit = k;
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const k of keys) { if (stepS(k.sp, dt)) m = true; draw(k); }
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    if (!over) {
      for (const k of keys) k.sp.t = k.rest;
      light(null);
      read.textContent = "rest";
    } else {
      let near = keys[0], best = Infinity;
      for (const k of keys) {
        const d = Math.hypot(k.cx - over[0], k.cy - over[1]);
        k.sp.t = TRAVEL * falloff(d / (R * U));
        // a wide key is measured from the nearest point of its centre line, so the spacebar answers along its length
        const dx = Math.max(0, Math.abs(k.cx - over[0]) - ((ROWS[k.r][k.i] - 1) * U) / 2);
        const s = Math.hypot(dx, k.cy - over[1]);
        if (s < best) { best = s; near = k; }
      }
      light(near);
      read.textContent = `key ${near.r + 1}·${near.i + 1}`;
    }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], CZ + 10); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "keycaps",
  means: "A small keyboard: the keys nearest the pointer press down, the farther the less, and spring back.",
  rules: [1, 3, 5, 9],
  range: [1.1, 1.8, 2.8],
  mount,
});
