/**
 * Reels: a reel-to-reel deck, two reels lying on it, a head block in front
 * and two guide posts, the tape running between them. The pointer's x scrubs
 * the tape, on a spring: one pack shrinks as the other grows, and the reels
 * turn, their hubs and windows going round. The tape is the one bright line.
 * At rest a third of it has run through. The slider is the fullest a pack
 * gets, as its radius.
 *
 * The pattern: scrub. One spring, a hit test on fixed screen x, packs that
 * trade area, paint order left reel, right reel, posts, head, tape.
 */
const { Cam, circ, clamp, facing, fit, poly, prism, proj, ringAt, rings, seg, spring, stepS, mk, pointer, put, register, disposer, solid, open } = HL;

const DX = 150, DY = 74, DZ = 6, LX = 38, RX = 112, RY = 30, FL = 28, HUB = 5, PACK = 8.5, PZ = DZ + 1.5, PH = 5, REST = 0.33, CLIP = 180;
const HX = 75, HY = 60, POSTS = [[54, 60], [96, 60]];
const at = (ring, x, y) => ring.map((q) => ({ ...q, u: q.u + x, v: q.v + y }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let full = value;
  const C = Cam(45, 0.5, 1.85);
  fit(C, [[0, 0, 0], [DX, DY, 0], [DX, 0, 0], [0, DY, 0], [0, 0, DZ + 9], [DX, 0, DZ + 9]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const box = (x0, y0, x1, y1, r, b, z0, z1) => { const [o, i] = rings(x0, y0, x1, y1, r, b); put(solid(g), prism(P, front, o, i, z0, z1)); };
  box(0, 0, DX, DY, 6, 2, 0, DZ);

  // a reel: its flange, three windows that turn, the tape pack, the hub and its spokes
  const reel = (x) => {
    put(solid(g), prism(P, front, at(circ(FL, 40), x, RY), at(circ(FL - 1.2, 40), x, RY), DZ, PZ));
    const win = mk("path", { class: "nf lo" }, g), pack = solid(mk("g", {}, g)), hub = solid(mk("g", {}, g)), spokes = mk("path", { class: "nf lo" }, g);
    put(hub, prism(P, front, at(circ(HUB, 18), x, RY), at(circ(HUB - 1, 18), x, RY), PZ, PZ + PH + 1.5));
    return { x, win, pack, spokes, turn: 0 };
  };
  const L = reel(LX), R = reel(RX);
  for (const [x, y] of POSTS) put(solid(g), prism(P, front, at(circ(2.4, 16), x, y), at(circ(1.4, 16), x, y), DZ, DZ + 10));
  box(HX - 8, HY - 4, HX + 8, HY + 4, 2, 1, DZ, DZ + 9);
  const tape = mk("path", { class: "nf hi" }, g);

  const sp = spring(REST, { eps: 0.002 });
  let drawn = NaN, last = REST;
  const radius = (share) => Math.sqrt(PACK ** 2 + share * (full ** 2 - PACK ** 2));
  function drawReel(r, rp) {
    put(r.pack, prism(P, front, at(circ(rp, 40), r.x, RY), at(circ(rp - 1, 40), r.x, RY), PZ, PZ + PH));
    let w = "", s = "";
    for (let k = 0; k < 3; k++) {
      const a = r.turn + (k * 2 * Math.PI) / 3;
      if (rp < 19) w += poly(ringAt(P, at(circ(3.2, 12), r.x + 22 * Math.cos(a), RY + 22 * Math.sin(a)), PZ));
      s += seg(P(r.x + 1.5 * Math.cos(a), RY + 1.5 * Math.sin(a), PZ + PH + 1.5), P(r.x + (HUB - 1.2) * Math.cos(a), RY + (HUB - 1.2) * Math.sin(a), PZ + PH + 1.5));
    }
    r.win.setAttribute("d", w);
    r.spokes.setAttribute("d", s);
  }
  // where the tape leaves a pack for a post: the tangent on the half that faces us, so the pack never hides it
  function tangent(cx, rp, [px, py]) {
    const dx = px - cx, dy = py - RY, d = Math.hypot(dx, dy), b = Math.atan2(dy, dx), a = Math.acos(clamp(rp / d, -1, 1));
    const t1 = [cx + rp * Math.cos(b + a), RY + rp * Math.sin(b + a)], t2 = [cx + rp * Math.cos(b - a), RY + rp * Math.sin(b - a)];
    return t1[0] + t1[1] > t2[0] + t2[1] ? t1 : t2;
  }

  function draw() {
    const p = sp.x;
    if (p === drawn) return;
    drawn = p;
    const rl = radius(1 - p), rr = radius(p);
    // the reels turn by the tape that passed, each by its own radius
    const moved = (p - last) * 300;
    last = p;
    L.turn += moved / rl; R.turn += moved / rr;
    drawReel(L, rl); drawReel(R, rr);
    const z = PZ + PH / 2, Q = ([x, y]) => P(x, y, z);
    tape.setAttribute("d", open([tangent(LX, rl, POSTS[0]), [POSTS[0][0], POSTS[0][1] + 2.4], [HX - 8, HY + 4.4], [HX + 8, HY + 4.4], [POSTS[1][0], POSTS[1][1] + 2.4], tangent(RX, rr, POSTS[1])].map(Q)));
  }

  const B = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);

  const xL = P(LX, RY, PZ)[0], xR = P(RX, RY, PZ)[0];
  const clock = (p) => { const s = Math.round(p * CLIP); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  bag.add(pointer(stage, {
    move: ([x]) => { sp.t = clamp((x - xL) / (xR - xL), 0, 1); read.textContent = clock(sp.t); B.wake(); },
    leave: () => { sp.t = REST; read.textContent = "rest"; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { full = v; drawn = NaN; B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "reels",
  means: "A reel-to-reel deck: the pointer scrubs the tape, one pack shrinking as the other grows, the reels turning.",
  rules: [1, 3, 4, 8],
  range: [18, 21.5, 25],
  mount,
});
