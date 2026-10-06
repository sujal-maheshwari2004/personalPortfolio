/**
 * Sorts: a printer's composing stick, a long tray with a back wall and a knee
 * at the end, holding a line of type sorts of uneven width, each with its nick
 * and its raised face. The pointer is projected onto the line's tops, which
 * never move, and each sort rises by its distance to it, on its own spring:
 * the next token being weighed. At rest two sorts stand proud, the higher one
 * bright. The slider is the reach, in sorts.
 *
 * The pattern: a continuous field along a line. Springs, a falloff by distance
 * in x, a hit test on a fixed plane, paint order along the stick.
 */
const { Cam, facing, fit, poly, prism, proj, ringAt, rings, rrect, seg, unproj, spring, stepS, mk, pointer, put, register, disposer, solid } = HL;

const WID = [6, 9, 5, 8, 10, 6, 7, 9, 5, 8, 7, 9], N = WID.length, GAP = 0.5, SH = 24, Y0 = 3, Y1 = 19, BZ = 3, RISE = 15;
const REST = { 3: 6, 7: 10 };
const X = [];
{ let x = 0; for (const w of WID) { X.push(x); x += w + GAP; } }
const LEN = X[N - 1] + WID[N - 1];
const falloff = (u) => (u >= 1 ? 0.07 : 0.07 + 0.93 * (0.5 + 0.5 * Math.cos(Math.PI * u)));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.7);
  fit(C, [[-7, 0, 0], [LEN + 4, 22, 0], [LEN + 4, 0, 0], [-7, 22, 0], [-7, 0, SH + 2], [LEN, 0, BZ + SH + RISE]], 200, 166);
  const P = proj(C), front = facing(C);
  let R = value, over = null;
  const g = mk("g", {}, svg);

  // the stick: its floor, the back wall, the knee at the end
  const box = (x0, y0, x1, y1, r, b, z0, z1) => { const [o, i] = rings(x0, y0, x1, y1, r, b); put(solid(g), prism(P, front, o, i, z0, z1)); };
  box(-7, 0, LEN + 4, 22, 2.4, 1.2, 0, BZ);
  box(-7, 0, LEN + 4, 2.6, 1, 0.5, BZ, BZ + 17);
  box(-7, 2.6, -2.5, 22, 1.4, 0.8, BZ, BZ + SH + 2);

  const sorts = WID.map((w, i) => {
    const el = solid(mk("g", {}, g));
    const nick = mk("path", { class: "nf lo" }, el.g), face = mk("path", { class: "nf" }, el.g);
    const rest = REST[i] || 0;
    const [ring, inner] = rings(X[i], Y0, X[i] + w, Y1, 1.1, 0.7);
    return { i, w, el, nick, face, ring, inner, rest, sp: spring(rest, { eps: 0.04 }), drawn: NaN };
  });

  function draw(s) {
    const lift = s.sp.x;
    if (lift === s.drawn) return;
    s.drawn = lift;
    const z0 = BZ + lift, z1 = z0 + SH;
    put(s.el, prism(P, front, s.ring, s.inner, z0, z1));
    s.nick.setAttribute("d", seg(P(X[s.i] + 0.8, Y1, z0 + 5), P(X[s.i] + s.w - 0.8, Y1, z0 + 5)));
    s.face.setAttribute("d", poly(ringAt(P, rrect(X[s.i] + 1.4, Y0 + 3, X[s.i] + s.w - 1.4, Y1 - 3, 0.8, 3), z1)));
  }

  const restMark = sorts.reduce((a, b) => (b.rest > a.rest ? b : a));
  let lit = null;
  function light(s) {
    if (s === lit) return;
    for (const e of sorts) { e.el.sil.classList.toggle("hi", e === s); e.face.classList.toggle("hi", e === s); }
    lit = s;
  }
  light(restMark);

  const B = register(stage, (dt) => {
    let m = false;
    for (const s of sorts) { if (stepS(s.sp, dt)) m = true; draw(s); }
    return m;
  });
  bag.add(B.unregister);

  const mean = LEN / N;
  function retarget() {
    if (!over) {
      for (const s of sorts) s.sp.t = s.rest;
      light(restMark);
      read.textContent = "rest";
    } else {
      let near = sorts[0], best = Infinity;
      for (const s of sorts) {
        const d = Math.abs(X[s.i] + s.w / 2 - over[0]);
        s.sp.t = RISE * falloff(d / (R * mean));
        if (d < best) { best = d; near = s; }
      }
      light(near);
      read.textContent = "sort " + String(near.i + 1).padStart(2, "0");
    }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], BZ + SH); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "sorts",
  means: "A line of type in a composing stick: the sorts nearest the pointer rise, the farther the less.",
  rules: [1, 3, 5, 9],
  range: [1.2, 2.2, 3.6],
  mount,
});
