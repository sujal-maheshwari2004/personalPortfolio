/**
 * Press: a screw press, a bed between two uprights under a crossbeam, the
 * screw through it and the platen hanging from the screw, a sheet waiting on
 * the bed and a bar across the screw's head. The pointer's height sets how far
 * the platen comes down, on a spring, and the bar turns with the screw. At
 * rest the platen hangs half way and the sheet is bright; when the pointer
 * presses, the platen takes the bright edge. The slider is how far it may come
 * down, as a share of its travel.
 *
 * The pattern: a continuous press. One spring, a hit test on fixed screen
 * heights, paint order by x, then up through the crossbeam.
 */
const { Cam, circ, clamp, facing, fit, hull, open, poly, prism, proj, ringAt, rings, rrect, run, seg, spring, stepS, mk, pointer, put, register, disposer, solid } = HL;

const BX = 66, BY = 40, BZ = 8, UW = 8, UT = 76, BEAM = 10, PX0 = 14, PX1 = 52, PT = 5, ZTOP = 60, ZBOT = BZ + 1.6, REST = 0.45, BAR = 30;
const CX = BX / 2, CY = BY / 2, ZS = UT + BEAM + 7;
const zAt = (t) => ZTOP - t * (ZTOP - ZBOT);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value;
  const C = Cam(45, 0.5, 2.4);
  fit(C, [[0, 0, 0], [BX, BY, 0], [BX, 0, 0], [0, BY, 0], [CX - BAR, CY, ZS + 3], [CX + BAR, CY, ZS + 3], [CX, CY - BAR, ZS + 3], [CX, CY + BAR, ZS + 3]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const box = (parent, x0, y0, x1, y1, r, b, z0, z1) => { const [o, i] = rings(x0, y0, x1, y1, r, b); const s = solid(parent); put(s, prism(P, front, o, i, z0, z1)); return s; };

  box(g, 0, 0, BX, BY, 4, 1.6, 0, BZ);
  box(g, 0, CY - 7, UW, CY + 7, 2, 1, BZ, UT);
  const sheet = mk("path", { d: poly(ringAt(P, rrect(PX0 + 2, 9, PX1 - 2, BY - 9, 1.2, 3), BZ + 0.6)), class: "sil hi" }, g);
  const platen = solid(mk("g", {}, g)), screwLow = solid(mk("g", {}, g)), threads = mk("path", { class: "nf lo" }, g);
  box(g, BX - UW, CY - 7, BX, CY + 7, 2, 1, BZ, UT);
  box(g, -4, CY - 9, BX + 4, CY + 9, 3, 1.4, UT, UT + BEAM);
  const screwTop = solid(mk("g", {}, g)), bar = solid(mk("g", {}, g));
  const screw = circ(2.6, 20), screwIn = circ(1.6, 20), at = (ring, x, y) => ring.map((q) => ({ ...q, u: q.u + x, v: q.v + y }));
  put(screwTop, prism(P, front, at(screw, CX, CY), at(screwIn, CX, CY), UT + BEAM, ZS));

  const sp = spring(REST, { eps: 0.002 });
  let drawn = NaN;
  function draw() {
    const t = sp.x;
    if (t === drawn) return;
    drawn = t;
    const z = zAt(t), [pr, pi] = rings(PX0, 5, PX1, BY - 5, 2.6, 1.2);
    put(platen, prism(P, front, pr, pi, z, z + PT));
    put(screwLow, prism(P, front, at(screw, CX, CY), at(screwIn, CX, CY), z + PT, UT));
    let th = "";
    for (let zz = z + PT + 4; zz < UT - 2; zz += 5) th += seg(P(CX + 2.4, CY - 1, zz), P(CX + 1, CY + 2.4, zz + 2.5));
    threads.setAttribute("d", th);
    // the bar turns with the screw: two turns over the whole travel
    const a = t * Math.PI * 4, ca = Math.cos(a), sa = Math.sin(a);
    const ring = rrect(-BAR, -1.8, BAR, 1.8, 1.8, 4).map((q) => ({ u: CX + q.u * ca - q.v * sa, v: CY + q.u * sa + q.v * ca, nu: q.nu * ca - q.nv * sa, nv: q.nu * sa + q.nv * ca }));
    const ends = [[CX + BAR * ca, CY + BAR * sa], [CX - BAR * ca, CY - BAR * sa]];
    put(bar, {
      sil: poly(hull(ringAt(P, ring, ZS - 3).concat(ringAt(P, ring, ZS)))),
      crease: open(ringAt(P, run(ring, front), ZS)) + ends.map((e) => poly(ringAt(P, at(circ(2.8, 14), ...e), ZS + 0.4))).join(""),
    });
  }

  function light(pressing) {
    sheet.classList.toggle("hi", !pressing);
    platen.sil.classList.toggle("hi", pressing);
  }

  const B = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);

  // the pointer's height between two fixed screen heights: the crossbeam and the bed
  const yTop = P(CX, CY, UT)[1], yBot = P(CX, CY, BZ)[1];
  bag.add(pointer(stage, {
    move: ([, y]) => {
      sp.t = reach * clamp((y - yTop) / (yBot - yTop), 0, 1);
      light(true);
      read.textContent = `press ${Math.round(sp.t * 100)}%`;
      B.wake();
    },
    leave: () => { sp.t = REST; light(false); read.textContent = "rest"; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { reach = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "press",
  means: "A screw press: the pointer's height screws the platen down onto the sheet, and the bar turns with it.",
  rules: [1, 4, 6, 9],
  range: [0.6, 0.85, 1],
  mount,
});
