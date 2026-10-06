/**
 * Shelf: a row of books of uneven height and thickness between two bookends,
 * against a back panel, with the last one leaning and two lying flat at the
 * end. The book under the pointer slides out by its spine; its neighbours come
 * a little way with it, staggered outwards on the 700ms lift curve. At rest
 * one book stands half out and takes the bright edge. The slider is the
 * stagger, in ms.
 *
 * The pattern: discrete items. Tweens, a stagger by distance, a hit test on
 * the rest centres' screen x, paint order by x, which no pose ever changes.
 */
const { Cam, facing, fit, hull, open, poly, prism, proj, ringAt, rings, rrect, run, seg, tdone, tset, tval, tween, mk, pointer, put, register, disposer, solid } = HL;

const T = [7, 9, 6, 8, 10, 7, 6, 9, 8, 7, 9], H = [52, 58, 46, 60, 54, 49, 57, 44, 55, 50, 47];
const DEPTH = [28, 31, 26, 32, 30, 27, 29, 25, 31, 28, 27], FRONT = 30, GAP = 0.6;
const LEAN = -0.22, PULL = 14, NEAR = [PULL, 4.5, 1.6], REST_OUT = 3, REST_PULL = 9;
const N = T.length, BASE = [];
{ let x = 0; for (let i = 0; i < N; i++) { if (i === N - 1) x += -LEAN * Math.min(H[i - 1], H[i]); BASE.push(x); x += T[i] + GAP; } }
const ROW = BASE[N - 1] + T[N - 1], SX = ROW + 3, SW = 36, END = SX + SW + 3;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const C = Cam(45, 0.5, 1.9);
  fit(C, [[-14, -8, -5], [END + 6, -8, 64], [END + 6, 40, -5], [-14, 40, -5], [-14, -8, 64], [0, FRONT + PULL, 0]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const box = (x0, y0, x1, y1, r, b, z0, z1) => { const [o, i] = rings(x0, y0, x1, y1, r, b); put(solid(g), prism(P, front, o, i, z0, z1)); };

  // back panel and plank, far to near
  box(-14, -8, END + 6, -5, 1.2, 0.6, 0, 64);
  box(-14, -5, END + 6, 36, 3, 1.6, -5, 0);
  box(-4, 2, -1.6, 26, 1, 0.5, 0, 38);

  const books = [];
  for (let i = 0; i < N; i++) {
    const el = solid(mk("g", {}, g));
    const bands = mk("path", { class: "nf lo" }, el.g);
    const rest = i === REST_OUT ? REST_PULL : 0;
    books.push({ i, el, bands, rest, lean: i === N - 1 ? LEAN : 0, y: tween(rest), drawn: NaN });
  }
  // two lying flat, then the far bookend
  box(SX, 3, SX + SW, 28, 1.6, 0.8, 0, 7);
  box(SX + 1.5, 4.5, SX + SW - 2.5, 27, 1.6, 0.8, 7, 12.5);
  box(END - 2.4, 2, END, 26, 1, 0.5, 0, 38);

  function draw(b, p) {
    if (p === b.drawn) return;
    b.drawn = p;
    const x0 = BASE[b.i], x1 = x0 + T[b.i], y0 = FRONT - DEPTH[b.i] + p, y1 = FRONT + p, h = H[b.i], dx = b.lean * h;
    const foot = rrect(x0, y0, x1, y1, 1.3, 4), top = rrect(x0 + dx, y0, x1 + dx, y1, 1.3, 4);
    const inner = rrect(x0 + dx + 0.8, y0 + 0.8, x1 + dx - 0.8, y1 - 0.8, 0.6, 4);
    put(b.el, { sil: poly(hull(ringAt(P, foot, 0).concat(ringAt(P, top, h)))), crease: open(ringAt(P, run(inner, front), h)) });
    const band = (z) => seg(P(x0 + 1 + (dx * z) / h, y1, z), P(x1 - 1 + (dx * z) / h, y1, z));
    b.bands.setAttribute("d", band(6) + band(9) + band(h - 7));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const b of books) { draw(b, tval(b.y, now)); if (!tdone(b.y, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  // hit: the rest pose's spines, by screen x; they never move
  const spine = books.map((b) => {
    const cx = BASE[b.i] + T[b.i] / 2 + (b.lean * H[b.i]) / 2;
    return { x: P(cx, FRONT, H[b.i] / 2)[0], top: P(cx, FRONT, H[b.i])[1] - 10, bot: P(cx, FRONT, 0)[1] + 10 };
  });
  function hit([x, y]) {
    let a = -1, best = 1e9;
    spine.forEach((s, i) => { const d = Math.abs(s.x - x); if (d < best) { best = d; a = i; } });
    const s = spine[a];
    return best > 10 || y < s.top || y > s.bot ? -1 : a;
  }

  let act = -1;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    for (const b of books) {
      const k = Math.abs(b.i - a);
      tset(b.y, a < 0 ? b.rest : NEAR[k] || 0, now, Math.abs(b.i - from) * stag);
      b.el.sil.classList.toggle("hi", a < 0 ? b.i === REST_OUT : b.i === a);
    }
    read.textContent = a < 0 ? "rest" : "vol " + String(a + 1).padStart(2, "0");
    B.wake();
  }
  books[REST_OUT].el.sil.classList.add("hi");

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "shelf",
  means: "A shelf of books: the one under the pointer slides out by its spine, and its neighbours follow a little, in turn.",
  rules: [1, 2, 5, 8],
  range: [0, 45, 90],
  mount,
});
