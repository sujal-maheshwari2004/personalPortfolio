/**
 * Seesaw: a plank on a fulcrum between two open bins, a ball riding it. The
 * pointer's x tilts the plank, on a spring, and the ball rolls toward the low
 * end, on a spring of its own: classify, then route. The bin it is heading
 * for takes the bright rim. At rest the plank leans a little right and the
 * ball is part way down it. The slider is the steepest the plank tilts, in
 * degrees.
 *
 * The pattern: tilt and route. Two springs, a hit test on fixed screen x,
 * paint order by x under the plank, the ball on top.
 */
const { Cam, clamp, facing, fit, hull, open, poly, prism, proj, rad, ringAt, rings, rrect, run, spring, stepS, mk, pointer, put, register, disposer, solid } = HL;

const HALF = 68, PW = 11, PTH = 3, PZ = 34, FW = 12, FD = 10, BIN0 = 46, BIN1 = 74, BW = 14, BH = 10, BALL = 6, ROLL = 54, REST_A = -5, REST_S = 22;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let amax = value;
  const C = Cam(45, 0.5, 1.95);
  const lift = HALF * Math.sin(rad(22));
  fit(C, [[-BIN1, -BW, 0], [BIN1, BW, 0], [BIN1, -BW, 0], [-BIN1, BW, 0], [-HALF, 0, PZ + lift + 2 * BALL], [HALF, 0, PZ + lift + 2 * BALL]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // a bin: a box with its inner rim; the rim is what lights
  function bin(x0, x1) {
    const [o, i] = rings(x0, -BW, x1, BW, 3, 1.2);
    put(solid(g), prism(P, front, o, i, 0, BH));
    return mk("path", { d: poly(ringAt(P, rrect(x0 + 2.2, -BW + 2.2, x1 - 2.2, BW - 2.2, 1.4, 4), BH)), class: "nf" }, g);
  }
  const left = bin(-BIN1, -BIN0);
  // the fulcrum: a wedge, its foot wider than its ridge
  put(solid(g), {
    sil: poly(hull(ringAt(P, rrect(-FW, -FD, FW, FD, 2.5, 4), 0).concat(ringAt(P, rrect(-1.6, -FD, 1.6, FD, 1.2, 4), PZ)))),
    crease: open(ringAt(P, run(rrect(-0.8, -FD + 0.8, 0.8, FD - 0.8, 0.6, 4), front), PZ)),
  });
  const right = bin(BIN0, BIN1);
  const plank = solid(g);
  const ball = mk("ellipse", { class: "sil" }, g);

  // the plank's rounded rings, tilted by a about the ridge
  const outer = rrect(-HALF, -PW, HALF, PW, 3.5, 6), inner = rrect(-HALF + 1.4, -PW + 1.4, HALF - 1.4, PW - 1.4, 2.2, 6);
  const tilt = (a) => (x, y, z) => P(x * Math.cos(a) - (z - PZ) * Math.sin(a), y, PZ + x * Math.sin(a) + (z - PZ) * Math.cos(a));
  const pts = (T, ring, z) => ring.map((q) => T(q.u, q.v, z));
  const e = [P(1, 0, 0), P(0, 1, 0), P(0, 0, 1)].map((p) => p.map((v, k) => v - P(0, 0, 0)[k]));
  const S = Math.sqrt((e[0][0] ** 2 + e[0][1] ** 2 + e[1][0] ** 2 + e[1][1] ** 2 + e[2][0] ** 2 + e[2][1] ** 2) / 2);
  ball.setAttribute("rx", BALL * S); ball.setAttribute("ry", BALL * S);

  const ang = spring(REST_A, { eps: 0.02 }), pos = spring(REST_S, { eps: 0.05 });
  let drawn = "";
  function draw() {
    const key = ang.x + ":" + pos.x;
    if (key === drawn) return;
    drawn = key;
    const T = tilt(rad(ang.x));
    put(plank, { sil: poly(hull(pts(T, outer, PZ).concat(pts(T, outer, PZ + PTH)))), crease: open(pts(T, run(inner, front), PZ + PTH)) });
    const [cx, cy] = T(pos.x, 0, PZ + PTH + BALL);
    ball.setAttribute("cx", cx); ball.setAttribute("cy", cy);
  }

  function aim(a) {
    // the ball rolls to the low end; on a level plank it stays where it is
    if (Math.abs(a) > 2) pos.t = a < 0 ? ROLL : -ROLL;
    left.classList.toggle("hi", pos.t < 0);
    right.classList.toggle("hi", pos.t >= 0);
  }

  const B = register(stage, (dt) => { const m = stepS(ang, dt) | stepS(pos, dt); draw(); return m; });
  bag.add(B.unregister);
  right.classList.add("hi");

  const x0 = P(0, 0, PZ)[0], span = P(HALF, 0, PZ)[0] - x0;
  bag.add(pointer(stage, {
    move: ([x]) => {
      ang.t = -amax * clamp((x - x0) / span, -1, 1);
      aim(ang.t);
      read.textContent = Math.abs(ang.t) < 2 ? "hold" : `bin ${ang.t < 0 ? "R" : "L"} · ${Math.round(Math.abs(ang.t))}°`;
      B.wake();
    },
    leave: () => { ang.t = REST_A; pos.t = REST_S; aim(0); read.textContent = "rest"; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { amax = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "seesaw",
  means: "A plank on a fulcrum between two bins: the pointer tilts it, and the ball rolls off to one bin.",
  rules: [1, 3, 4, 8],
  range: [8, 14, 20],
  mount,
});
