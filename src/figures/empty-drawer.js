/**
 * Empty drawer: one card-catalogue drawer, out of its cabinet, holding no
 * cards. A rod runs its length and a follower block, the part that would hold
 * the cards upright, stands on it. The pointer is projected onto the floor of
 * the drawer, which never moves, and the follower slides to it on a spring:
 * there is nothing for it to stop against. The slider is how far down the
 * drawer the follower may travel, as a share of its length.
 *
 * The pattern: an empty state. One spring, a hit test on a fixed plane, a rest
 * that is the whole object with nothing in it, and one bright mark.
 */
const { Cam, clamp, facing, fit, hull, open, poly, prism, proj, ringAt, rings, rrect, run, seg, unproj, spring, stepS, mk, pointer, put, register, disposer, solid } = HL;

const X0 = 0, X1 = 36, Y0 = 0, Y1 = 104, WH = 12, WR = 6, WT = 2.4, RZ = 4, FT = 3.2, FH = 19, REST = 26;

/** A run of points ordered left to right on screen. */
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value;
  const C = Cam(45, 0.5, 2.7);
  fit(C, [[X0, Y0, 0], [X1, Y1, 0], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, FH], [X1, Y0, FH]], 200, 166);
  const P = proj(C), front = facing(C);
  const outer = rrect(X0, Y0, X1, Y1, WR, 6), inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
  const g = mk("g", {}, svg);

  // far half: body, the rim's inner edge, the floor seam along the far walls
  mk("path", { d: poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), class: "sil" }, g);
  mk("path", { d: poly(ringAt(P, inner, WH)), class: "nf" }, g);
  mk("path", { d: open(ringAt(P, run(inner, (q) => !front(q)), 0.5)), class: "nf lo" }, g);

  // the rod: the part behind the follower, the follower, the part in front
  const cx = (X0 + X1) / 2, rodBack = mk("path", { class: "nf" }, g);
  const fol = solid(mk("g", {}, g)), hole = mk("path", { class: "nf lo" }, fol.g);
  const rodFront = mk("path", { class: "nf" }, g);
  fol.sil.classList.add("hi");

  // near half: one opaque piece from the rim's inner edge down to the floor, then its lines
  const iF = LR(ringAt(P, run(inner, front), WH)), oT = LR(ringAt(P, run(outer, front), WH)), oB = LR(ringAt(P, run(outer, front), 0));
  mk("path", { d: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), class: "fo" }, g);
  mk("path", { d: open(oT), class: "nf lo" }, g);
  mk("path", { d: open(iF), class: "nf" }, g);
  mk("path", { d: open([oT[0], ...oB, oT[oT.length - 1]]), class: "nf sil" }, g);
  // on the front: the empty label frame, the pull, and the rod's end
  const onFront = (ring) => poly(ring.map((q) => P(q.u, Y1, q.v)));
  mk("path", { d: onFront(rrect(cx - 8, WH - 6, cx + 8, WH - 2.5, 1.2, 4)), class: "nf" }, g);
  mk("path", { d: onFront(rrect(cx - 5, 2.2, cx + 5, 5, 1.4, 4)), class: "nf" }, g);

  const sp = spring(REST, { eps: 0.03 });
  let drawn = NaN;
  function draw() {
    const y = sp.x;
    if (y === drawn) return;
    drawn = y;
    rodBack.setAttribute("d", seg(P(cx, Y0 + WT, RZ), P(cx, y, RZ)));
    rodFront.setAttribute("d", seg(P(cx, y + FT, RZ), P(cx, Y1 - WT, RZ)));
    const [r, i] = rings(X0 + WT + 1.5, y, X1 - WT - 1.5, y + FT, 1.2, 0.6);
    put(fol, prism(P, front, r, i, 0.6, FH));
    hole.setAttribute("d", poly(rrect(cx - 1.6, RZ - 1.6, cx + 1.6, RZ + 1.6, 1.6, 4).map((q) => P(q.u, y + FT, q.v))));
  }

  const B = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);

  const lo = Y0 + WT + 2, hi = () => lo + (Y1 - WT - FT - 2 - lo) * reach;
  let over = null;
  function retarget() {
    sp.t = over ? clamp(over[1] - FT / 2, lo, hi()) : REST;
    read.textContent = over ? "drawer · 0" : "rest";
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { reach = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "empty-drawer",
  means: "A catalogue drawer with no cards in it: the follower slides to the pointer, with nothing to stop against.",
  rules: [1, 3, 5, 6],
  range: [0.4, 0.7, 0.95],
  mount,
});
