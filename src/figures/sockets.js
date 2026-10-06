/**
 * Sockets: a rail of eight sockets graded from small to large, each with its
 * square drive and a knurled band. The socket under the pointer lifts off the
 * rail and its neighbours rise a little, staggered outwards on the 700ms lift
 * curve: the one retrieved, and the near misses. At rest one socket is half
 * lifted and bright. The slider is the stagger, in ms.
 *
 * The pattern: discrete items. Tweens, a stagger by distance, a hit test on
 * the rest centres' screen x, paint order along the rail.
 */
const { Cam, circ, facing, fit, open, poly, prism, proj, ringAt, rings, rrect, run, tdone, tset, tval, tween, mk, pointer, put, register, disposer, solid } = HL;

const RAD = [4.2, 4.8, 5.4, 6.1, 6.8, 7.6, 8.4, 9.3], HGT = [15, 16, 17, 18, 19.5, 21, 22.5, 24];
const N = RAD.length, GAP = 3.4, RZ = 4, NEAR = [17, 5, 1.6], REST = 5, REST_LIFT = 8;
const X = [];
{ let x = 0; for (let i = 0; i < N; i++) { x += (i ? RAD[i - 1] : 0) + (i ? GAP : 0) + RAD[i]; X.push(x); } }
const X0 = -8, X1 = X[N - 1] + RAD[N - 1] + 8;
const at = (ring, x, y) => ring.map((q) => ({ ...q, u: q.u + x, v: q.v + y }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const C = Cam(45, 0.5, 2.4);
  fit(C, [[X0, -12, 0], [X1, 12, 0], [X0, 12, 0], [X1, -12, 0], [X[N - 1], 0, RZ + HGT[N - 1] + NEAR[0]], [X[0], 0, RZ + HGT[0] + NEAR[0]]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const [rr, ri] = rings(X0, -11, X1, 11, 6, 1.6);
  put(solid(g), prism(P, front, rr, ri, 0, RZ));
  // the rail's studs, one under each socket
  for (let i = 0; i < N; i++) mk("path", { d: poly(ringAt(P, at(circ(2, 12), X[i], 0), RZ)), class: "nf lo" }, g);

  const socks = [];
  for (let i = 0; i < N; i++) {
    const el = solid(mk("g", {}, g));
    const band = mk("path", { class: "nf lo" }, el.g), drive = mk("path", { class: "nf lo" }, el.g);
    const r = RAD[i], rest = i === REST ? REST_LIFT : 0;
    socks.push({ i, el, band, drive, ring: at(circ(r, 28), X[i], 0), inner: at(circ(r - 1.1, 28), X[i], 0), rest, z: tween(rest), drawn: NaN });
  }

  function draw(s, lift) {
    if (lift === s.drawn) return;
    s.drawn = lift;
    const z0 = RZ + lift, z1 = z0 + HGT[s.i], k = RAD[s.i] * 0.42;
    put(s.el, prism(P, front, s.ring, s.inner, z0, z1));
    s.band.setAttribute("d", open(ringAt(P, run(s.ring, front), z0 + HGT[s.i] * 0.32)));
    s.drive.setAttribute("d", poly(ringAt(P, rrect(X[s.i] - k, -k, X[s.i] + k, k, 0.6, 2), z1)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const s of socks) { draw(s, tval(s.z, now)); if (!tdone(s.z, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  // hit: the rest pose's centres, by screen x; they never move
  const spots = socks.map((s) => ({ x: P(X[s.i], 0, RZ + HGT[s.i] / 2)[0], top: P(X[s.i], 0, RZ + HGT[s.i] + 18)[1], bot: P(X[s.i], 0, 0)[1] + 14 }));
  function hit([x, y]) {
    let a = -1, best = 1e9;
    spots.forEach((s, i) => { const d = Math.abs(s.x - x); if (d < best) { best = d; a = i; } });
    const s = spots[a];
    return best > 14 || y < s.top || y > s.bot ? -1 : a;
  }

  let act = -1;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    for (const s of socks) {
      tset(s.z, a < 0 ? s.rest : NEAR[Math.abs(s.i - a)] || 0, now, Math.abs(s.i - from) * stag);
      s.el.sil.classList.toggle("hi", a < 0 ? s.i === REST : s.i === a);
    }
    read.textContent = a < 0 ? "rest" : "tool " + String(a + 1).padStart(2, "0");
    B.wake();
  }
  socks[REST].el.sil.classList.add("hi");

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "sockets",
  means: "A rail of graded sockets: the one under the pointer lifts off, and its neighbours rise a little, in turn.",
  rules: [1, 2, 8, 9],
  range: [0, 40, 85],
  mount,
});
