/**
 * Lighthouse: a banded tower that tapers from a rock to a gallery, a glazed
 * lantern and a cap. Its beam, two dashed rays and the arc between them,
 * swings to face the pointer on a spring: the sentinel watching where you
 * are. At rest it looks out to one side. The beam is the one bright stroke.
 * The slider is the beam's spread, in degrees.
 *
 * The pattern: aim. One spring on an angle (taken the short way round), a hit
 * test on the fixed plane at the lantern's height, and a beam moved in paint
 * order behind the tower or in front of it.
 */
const { Cam, circ, facing, fit, hull, open, poly, prism, proj, rad, ringAt, run, seg, unproj, spring, stepS, mk, pointer, put, register, disposer, solid } = HL;

const RK = 34, RH = 7, TF = 14, TT = 8.5, TZ = 70, GR = 13, GT = 2.4, LR = 7, LH = 10, CR = 9, CH = 8, BEAM = 50, REST = -25;
const ZL = TZ + GT + LH / 2;
const rAt = (z) => TF + ((TT - TF) * (z - RH)) / (TZ - RH);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let spread = value;
  const C = Cam(45, 0.5, 2.1);
  const edge = [];
  for (let k = 0; k < 16; k++) edge.push([BEAM * Math.cos((k * Math.PI) / 8), BEAM * Math.sin((k * Math.PI) / 8), ZL]);
  fit(C, [[-RK, -RK, 0], [RK, RK, 0], [RK, -RK, 0], [-RK, RK, 0], [0, 0, TZ + GT + LH + CH], ...edge], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const beam = mk("path", { class: "nf dash hi" }, g);
  const tower = mk("g", {}, g);
  put(solid(tower), prism(P, front, circ(RK, 40), circ(RK - 2.2, 40), 0, RH));
  // the tower: a tapered solid and its two bands
  put(solid(tower), {
    sil: poly(hull(ringAt(P, circ(TF, 32), RH).concat(ringAt(P, circ(TT, 32), TZ)))),
    crease: open(ringAt(P, run(circ(TT - 1.2, 32), front), TZ)),
  });
  for (const z of [RH + 22, RH + 42]) mk("path", { d: open(ringAt(P, run(circ(rAt(z), 32), front), z)), class: "nf lo" }, tower);
  put(solid(tower), prism(P, front, circ(GR, 32), circ(GR - 1.4, 32), TZ, TZ + GT));
  put(solid(tower), prism(P, front, circ(LR, 28), circ(LR - 1, 28), TZ + GT, TZ + GT + LH));
  // the lantern's glazing bars, on the side that faces us
  for (const a of [10, 45, 80]) {
    const x = LR * Math.cos(rad(a)), y = LR * Math.sin(rad(a));
    mk("path", { d: seg(P(x, y, TZ + GT + 1), P(x, y, TZ + GT + LH - 1)), class: "nf lo" }, tower);
  }
  mk("path", { d: poly(hull(ringAt(P, circ(CR, 28), TZ + GT + LH).concat([P(0, 0, TZ + GT + LH + CH)]))), class: "sil" }, tower);

  const sp = spring(REST, { eps: 0.05 });
  let drawn = NaN, behind = null;
  function draw() {
    const a = sp.x;
    if (a === drawn) return;
    drawn = a;
    const w = spread / 2, ray = (t, r) => P(r * Math.cos(rad(a + t)), r * Math.sin(rad(a + t)), ZL);
    const arc = (r) => { const pts = []; for (let k = 0; k <= 8; k++) pts.push(ray(-w + (k * 2 * w) / 8, r)); return open(pts); };
    beam.setAttribute("d", seg(ray(-w, LR + 1), ray(-w, BEAM)) + seg(ray(w, LR + 1), ray(w, BEAM)) + seg(ray(0, LR + 1), ray(0, BEAM)) + arc(BEAM) + arc(BEAM * 0.62));
    // away from us, the beam goes behind the tower; toward us, in front of it
    const back = Math.cos(rad(a - 45)) < 0;
    if (back !== behind) { behind = back; if (back) tower.before(beam); else tower.after(beam); }
  }

  const B = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);

  let over = null;
  function retarget() {
    if (over && Math.hypot(over[0], over[1]) > 4) {
      const want = (Math.atan2(over[1], over[0]) * 180) / Math.PI;
      sp.t = sp.x + ((((want - sp.x) % 360) + 540) % 360) - 180;
      read.textContent = `bearing ${String(Math.round(((want % 360) + 360) % 360)).padStart(3, "0")}°`;
    } else if (!over) {
      sp.t = sp.x + ((((REST - sp.x) % 360) + 540) % 360) - 180;
      read.textContent = "rest";
    }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], ZL); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { spread = v; drawn = NaN; B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "lighthouse",
  means: "A lighthouse whose beam swings round to watch the pointer, wherever it goes.",
  rules: [1, 4, 6, 8],
  range: [10, 18, 30],
  mount,
});
