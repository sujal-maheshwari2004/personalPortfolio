/**
 * Calendar: a desk calendar on its easel, a stack of pages hanging from a ring
 * binding, each ruled with a header and three lines, its day in dots. The pointer's x says how
 * many days to turn, and the pages flip up over the binding to the back one
 * after another, staggered on the 700ms lift curve: three days down to
 * minutes. At rest two pages are turned and a third stands half way over,
 * bright. The slider is the stagger, in ms.
 *
 * The pattern: flip. Tweens on each page's angle round the hinge, a stagger
 * by distance from the page that changes, paint order re-sorted by depth.
 */
const { Cam, clamp, facing, fit, place, poly, prism, proj, rad, rings, rrect, seg, tdone, tset, tval, tween, mk, pointer, put, register, disposer, solid } = HL;

const N = 7, W = 64, H = 54, PL = 50, TILT = 17, FAN = 1.6, REST_N = 2, REST_MID = 2, MID = 104;
// a page's angle round the hinge: 0 hangs straight down, small leans to the front, 360 - small to the back
const frontAt = (i) => TILT + (N - i) * FAN, backAt = (i) => 360 - TILT - (i + 1) * FAN;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const C = Cam(45, 0.5, 2.1);
  const reach = PL * Math.sin(rad(TILT + 6));
  fit(C, [[-4, -reach - 4, 0], [W + 4, reach + 4, 0], [W + 4, -reach - 4, 0], [-4, reach + 4, 0], [0, 0, H + PL], [W, 0, H + PL]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const [br, bi] = rings(-4, -reach - 4, W + 4, reach + 4, 4, 1.6);
  put(solid(g), prism(P, front, br, bi, 0, 2.5));

  // a point in a page's plane: u along the hinge, v down the page, at angle psi
  const at = (psi, u, v, lift = 0) => { const s = Math.sin(rad(psi)), c = Math.cos(rad(psi)); return P(u, v * s + lift * c, H - v * c + lift * s); };
  const shape = rrect(2, 1, W - 2, PL, 2.4, 4);
  const easel = mk("path", { class: "sil" }, g);
  const stack = mk("g", {}, g);
  const pages = [];
  for (let i = 0; i < N; i++) {
    const grp = mk("g", {}, stack);
    const plate = mk("path", { class: "sil" }, grp), lines = mk("path", { class: "nf lo" }, grp);
    // the page's day, in dots along its header
    const dots = [];
    for (let k = 0; k <= i; k++) dots.push(mk("circle", { r: 1.25, class: "dot m" }, grp));
    const rest = i < REST_N ? backAt(i) : i === REST_MID ? MID : frontAt(i);
    pages.push({ i, grp, plate, lines, dots, psi: tween(rest), drawn: NaN });
  }
  const binding = mk("path", { class: "nf" }, g);
  // the easel's back leg sits behind the turned pages' hinge, at the back angle
  easel.setAttribute("d", poly(rrect(4, 0, W - 4, PL + 2, 3, 4).map((q) => at(360 - TILT - 1, q.u, q.v))));
  let ring = "";
  for (let k = 0; k < 6; k++) {
    const u = 6 + (k * (W - 12)) / 5, pts = [];
    for (let t = 0; t <= 12; t++) pts.push(P(u, 2.6 * Math.sin((t * Math.PI) / 6), H + 2.6 * Math.cos((t * Math.PI) / 6)));
    ring += poly(pts);
  }
  binding.setAttribute("d", ring);

  function draw(p, psi) {
    if (psi === p.drawn) return false;
    p.drawn = psi;
    p.plate.setAttribute("d", poly(shape.map((q) => at(psi, q.u, q.v))));
    const side = Math.sin(rad(psi)) >= 0 ? 0.3 : -0.3;
    p.dots.forEach((d, k) => place(d, at(psi, 9 + k * 5, 6, side)));
    p.lines.setAttribute("d", seg(at(psi, 8, 12, side), at(psi, W - 8, 12, side)) + [22, 30, 38].map((v) => seg(at(psi, 8, v, side), at(psi, W * 0.6, v, side))).join(""));
    return true;
  }

  const B = register(stage, (_dt, now) => {
    let moving = false, changed = false;
    for (const p of pages) { if (draw(p, tval(p.psi, now))) changed = true; if (!tdone(p.psi, now)) moving = true; }
    // depth: a page's centre lies at sin(psi) toward us; paint from the back
    if (changed) [...pages].sort((a, b) => Math.sin(rad(a.drawn)) - Math.sin(rad(b.drawn))).forEach((p) => stack.appendChild(p.grp));
    return moving;
  });
  bag.add(B.unregister);

  function light(p) { for (const q of pages) q.plate.classList.toggle("hi", q === p); }
  light(pages[REST_MID]);

  let n = -1;
  function turn(k) {
    if (k === n) return;
    const now = performance.now(), from = k < 0 ? REST_N : Math.min(k, n < 0 ? REST_N : n);
    n = k;
    for (const p of pages) {
      const to = k < 0 ? (p.i < REST_N ? backAt(p.i) : p.i === REST_MID ? MID : frontAt(p.i)) : p.i < k ? backAt(p.i) : frontAt(p.i);
      tset(p.psi, to, now, Math.abs(p.i - from) * stag);
    }
    light(k < 0 ? pages[REST_MID] : pages[clamp(k, 0, N - 1)]);
    read.textContent = k < 0 ? "rest" : `day ${k + 1}`;
    B.wake();
  }

  const x0 = P(0, 0, H)[0], x1 = P(W, 0, H)[0];
  bag.add(pointer(stage, {
    move: ([x]) => turn(clamp(Math.round(((x - x0) / (x1 - x0)) * (N - 1)), 0, N - 1)),
    leave: () => turn(-1),
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "calendar",
  means: "A desk calendar: the pointer says how many days to turn, and the pages flip over the top one after another.",
  rules: [1, 2, 6, 8],
  range: [0, 60, 120],
  mount,
});
