/**
 * Gears: a train of three meshing gears on a plate, large to small, each with
 * its hub and windows, and a crank knob on the large one. The pointer's
 * bearing round the large gear turns the crank, on a spring taken the short
 * way round, and the train follows at its ratios, each gear the other way to
 * its neighbour: one hand, every department moving. The knob is the bright
 * mark. The slider is the gearing from pointer to crank.
 *
 * The pattern: drive. One spring on an angle, ratios from tooth counts, a hit
 * test on the fixed plane of the gear tops, paint order by depth.
 */
const { Cam, circ, clamp, facing, fit, poly, prism, proj, ringAt, rings, unproj, spring, stepS, mk, pointer, put, register, disposer, solid } = HL;

const M = 2.8, Z0 = 4, Z1 = 10, REST = 30;
// each gear: teeth, centre; the second and third mesh along the line from the one before
const G = [{ n: 18, x: 0, y: 0 }, { n: 12, a: -30 }, { n: 8, a: 60 }];
G.forEach((g, i) => {
  g.rp = (M * g.n) / 2;
  if (i) { const p = G[i - 1], d = p.rp + g.rp, a = (g.a * Math.PI) / 180; g.x = p.x + d * Math.cos(a); g.y = p.y + d * Math.sin(a); g.al = a; }
});

/** The toothed outline of a gear turned by rot, as world points [x, y]. */
function teeth(g, rot) {
  const pts = [], k = g.n * 12;
  for (let s = 0; s < k; s++) {
    const t = (s / k) * 2 * Math.PI, r = g.rp + 1.9 * clamp(1.7 * Math.cos(g.n * (t - rot)), -1, 1);
    pts.push([g.x + r * Math.cos(t), g.y + r * Math.sin(t)]);
  }
  return pts;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let gain = value;
  const C = Cam(45, 0.5, 2.3);
  fit(C, [[-32, -48, 0], [66, 34, 0], [66, -48, 0], [-32, 34, 0], [0, 0, Z1 + 9]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const [br, bi] = rings(-32, -48, 66, 34, 8, 2.2);
  put(solid(g), prism(P, front, br, bi, 0, Z0));

  const at = (ring, x, y) => ring.map((q) => ({ ...q, u: q.u + x, v: q.v + y }));
  const gears = G.map((gr) => ({ gr, d: gr.x + gr.y })).sort((a, b) => a.d - b.d).map(({ gr }) => {
    const grp = mk("g", {}, g);
    const under = mk("path", { class: "lo" }, grp), side = solid(grp), top = mk("path", { class: "sil" }, grp);
    const wins = mk("path", { class: "nf lo" }, grp), hub = solid(grp);
    put(side, prism(P, front, at(circ(gr.rp - 1.9, 40), gr.x, gr.y), at(circ(gr.rp - 3, 40), gr.x, gr.y), Z0, Z1));
    put(hub, prism(P, front, at(circ(3.2, 16), gr.x, gr.y), at(circ(2.2, 16), gr.x, gr.y), Z1, Z1 + 2.5));
    return { gr, under, top, wins, grp };
  });
  const big = gears.find((x) => x.gr === G[0]);
  const knob = solid(mk("g", {}, big.grp));
  knob.sil.classList.add("hi");

  const sp = spring(REST, { eps: 0.05 });
  let drawn = NaN;
  function draw() {
    const r1 = (sp.x * Math.PI) / 180;
    if (r1 === drawn) return;
    drawn = r1;
    // each gear meshes with the one before: tooth against gap at their line of centres
    const rot = [r1];
    for (let i = 1; i < G.length; i++) { const p = G[i - 1], q = G[i]; rot.push(q.al + Math.PI + (p.n * (q.al - rot[i - 1]) - Math.PI) / q.n); }
    for (const x of gears) {
      const i = G.indexOf(x.gr), outline = teeth(x.gr, rot[i]);
      x.under.setAttribute("d", poly(outline.map(([u, v]) => P(u, v, Z0))));
      x.top.setAttribute("d", poly(outline.map(([u, v]) => P(u, v, Z1))));
      let w = "";
      if (x.gr.n > 8) for (let k = 0; k < 4; k++) {
        const a = rot[i] + (k * Math.PI) / 2, rr = x.gr.rp * 0.55;
        w += poly(ringAt(P, at(circ(x.gr.rp * 0.17, 12), x.gr.x + rr * Math.cos(a), x.gr.y + rr * Math.sin(a)), Z1));
      }
      x.wins.setAttribute("d", w);
    }
    const kx = G[0].rp * 0.72 * Math.cos(r1 + 0.39), ky = G[0].rp * 0.72 * Math.sin(r1 + 0.39);
    put(knob, prism(P, front, at(circ(2.6, 16), kx, ky), at(circ(1.6, 16), kx, ky), Z1, Z1 + 9));
  }

  const B = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);

  const short = (d) => ((d % 360) + 540) % 360 - 180;
  let base = null;
  function move(p) {
    const [x, y] = unproj(C, p[0], p[1], Z1), deg = (Math.atan2(y, x) * 180) / Math.PI;
    // first touch: the knob is pulled toward the pointer's bearing; after that the crank follows it, unwrapped, times the gearing
    const from = base === null ? sp.t + 22 : base;
    sp.t += short(deg - from) * gain;
    base = deg;
    read.textContent = `crank ${String(Math.round((((sp.t % 360) + 360) % 360))).padStart(3, "0")}°`;
    B.wake();
  }

  bag.add(pointer(stage, {
    move,
    leave: () => { base = null; read.textContent = "rest"; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { gain = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "gears",
  means: "A train of meshing gears: moving round the large one turns its crank, and every gear follows.",
  rules: [1, 4, 6, 8],
  range: [0.5, 1, 2],
  mount,
});
