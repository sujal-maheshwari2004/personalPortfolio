/**
 * Table: a round table on a pedestal with eight chairs round it, each a seat
 * and a back. The chair under the pointer pulls in to the table and the two
 * either side lean in after it, staggered round the ring on the 700ms lift
 * curve: a whisper, and everyone can see who is whispering. At rest one chair
 * is drawn in, bright, and one pushed back. The slider is the stagger, in ms.
 *
 * The pattern: one of many, round a circle. Tweens, a stagger by distance
 * round the ring, a hit test by angle on a fixed plane, paint order by depth
 * either side of the table.
 */
const { Cam, circ, facing, fit, hull, open, poly, prism, proj, rad, ringAt, rrect, run, unproj, tdone, tset, tval, tween, mk, pointer, put, register, disposer, solid } = HL;

const N = 8, TR = 30, TZ = 27, OUT = 54, IN = 41, BACK = 59, SEAT = 15, BACKZ = 31, REST_IN = 5, REST_OUT = 1;
const ang = (i) => rad(i * 45 + 22.5);

/** A rounded rectangle in a chair's own frame (u out from the table, v round it), placed at (cx, cy) facing in. */
function chairRing(u0, v0, u1, v1, r, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return rrect(u0, v0, u1, v1, r, 4).map((q) => ({ u: cx + q.u * c - q.v * s, v: cy + q.u * s + q.v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c }));
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const C = Cam(45, 0.5, 2.0);
  const rim = [];
  for (let k = 0; k < 16; k++) rim.push([(BACK + 8) * Math.cos((k * Math.PI) / 8), (BACK + 8) * Math.sin((k * Math.PI) / 8), 0]);
  fit(C, [...rim, [0, 0, BACKZ], [-BACK, -BACK * 0.3, BACKZ]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg), far = mk("g", {}, g), table = mk("g", {}, g), near = mk("g", {}, g);

  put(solid(table), prism(P, front, circ(15, 28), circ(13.6, 28), 0, 3));
  put(solid(table), prism(P, front, circ(5, 20), circ(4, 20), 3, TZ - 3));
  put(solid(table), prism(P, front, circ(TR, 40), circ(TR - 1.6, 40), TZ - 3, TZ));

  const rest = (i) => (i === REST_IN ? IN : i === REST_OUT ? BACK : OUT);
  const chairs = [];
  for (let i = 0; i < N; i++) {
    const a = ang(i), toward = Math.cos(a) + Math.sin(a) > 0;
    const grp = mk("g", {}, toward ? near : far);
    // the back is on the chair's outer side: nearer than the seat on our side of the table, farther on the other
    const first = solid(grp), second = solid(grp);
    const [seat, back] = toward ? [first, second] : [second, first];
    chairs.push({ i, a, seat, back, r: tween(rest(i)), drawn: NaN });
  }
  // depth order inside each half: far chairs from the back, near chairs to the front
  const depth = (c) => Math.cos(c.a) + Math.sin(c.a);
  [...chairs].sort((x, y) => depth(x) - depth(y)).forEach((c) => (depth(c) > 0 ? near : far).appendChild(c.seat.g.parentNode));

  function draw(c, r) {
    if (r === c.drawn) return;
    c.drawn = r;
    const cx = r * Math.cos(c.a), cy = r * Math.sin(c.a);
    const s = chairRing(-6.5, -6.5, 6.5, 6.5, 2.4, cx, cy, c.a), si = chairRing(-5.5, -5.5, 5.5, 5.5, 1.6, cx, cy, c.a);
    put(c.seat, prism(P, front, s, si, 0, SEAT));
    const b = chairRing(5, -6.5, 7.6, 6.5, 1.2, cx, cy, c.a), bi = chairRing(5.6, -5.9, 7, 5.9, 0.6, cx, cy, c.a);
    put(c.back, { sil: poly(hull(ringAt(P, b, 0).concat(ringAt(P, b, BACKZ)))), crease: open(ringAt(P, run(bi, front), BACKZ)) });
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const c of chairs) { draw(c, tval(c.r, now)); if (!tdone(c.r, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  const ring = (i, j) => Math.min(Math.abs(i - j), N - Math.abs(i - j));
  let act = -1;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    for (const c of chairs) {
      const d = a < 0 ? -1 : ring(c.i, a);
      tset(c.r, d < 0 ? rest(c.i) : d === 0 ? IN : d === 1 ? IN + 6 : OUT, now, from < 0 ? 0 : ring(c.i, from) * stag);
      const on = a < 0 ? c.i === REST_IN : d === 0;
      c.seat.sil.classList.toggle("hi", on); c.back.sil.classList.toggle("hi", on);
    }
    read.textContent = a < 0 ? "rest" : `seat ${a + 1}`;
    B.wake();
  }
  chairs[REST_IN].seat.sil.classList.add("hi");
  chairs[REST_IN].back.sil.classList.add("hi");

  // hit: the angle round the table on the plane of the seats, which never moves
  function hit(p) {
    const [x, y] = unproj(C, p[0], p[1], SEAT);
    if (Math.hypot(x, y) < 12 || Math.hypot(x, y) > BACK + 14) return -1;
    const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
    return Math.floor(deg / 45) % N;
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "table",
  means: "A round table of eight: the chair under the pointer pulls in, and the two beside it lean in after.",
  rules: [1, 2, 6, 8],
  range: [0, 45, 90],
  mount,
});
