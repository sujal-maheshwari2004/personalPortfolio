/**
 * Coins: an order book on a tray, stacks of coins rising toward an empty gap
 * in the middle, the spread: bids on one side, asks on the other, the asks'
 * coins ringed. The stack under the pointer fans open from its top coin
 * down, staggered on the 700ms lift curve, its top coin lifted clear: the
 * trade. At rest the best ask's top coin hovers, bright. The slider is the
 * stagger, in ms.
 *
 * The pattern: one of many. Tweens, a stagger by distance from the top coin,
 * a hit test on the rest centres' screen x.
 */
const { Cam, circ, facing, fit, poly, prism, proj, ringAt, rings, tdone, tset, tval, tween, mk, pointer, put, register, disposer, solid } = HL;

const COUNT = [3, 5, 8, 0, 9, 6, 4], SPREAD = 3, PITCH = 22, R = 8.6, CT = 2.2, CS = 2.5, FAN = 3.6, TOP = 11, REST_LIFT = 5;
const N = COUNT.length, X1 = (N - 1) * PITCH;
const at = (ring, x) => ring.map((q) => ({ ...q, u: q.u + x }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const C = Cam(45, 0.5, 2.0);
  const high = 8 * (CS + FAN) + TOP + CT + 2;
  fit(C, [[-14, -14, -3], [X1 + 14, 14, -3], [X1 + 14, -14, -3], [-14, 14, -3], [2 * PITCH, 0, high], [4 * PITCH, 0, 9 * (CS + FAN) + TOP]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const [tr, ti] = rings(-14, -14, X1 + 14, 14, 7, 2);
  put(solid(g), prism(P, front, tr, ti, -3, 0));
  // the spread: an empty socket where no stack stands
  mk("path", { d: poly(ringAt(P, at(circ(R, 28), SPREAD * PITCH), 0)), class: "nf lo" }, g);

  const stacks = COUNT.map((n, s) => {
    const x = s * PITCH, ring = at(circ(R, 28), x), inner = at(circ(R - 1.1, 28), x), mark = at(circ(R - 3.2, 24), x);
    const coins = [];
    for (let c = 0; c < n; c++) {
      const el = solid(mk("g", {}, g));
      const ringed = s > SPREAD ? mk("path", { class: "nf lo" }, el.g) : null;
      coins.push({ c, el, ringed, z: tween(0), drawn: NaN });
    }
    return { s, n, x, ring, inner, mark, coins };
  });
  const restStack = stacks[SPREAD + 1], restCoin = restStack.coins[restStack.n - 1];
  tset(restCoin.z, REST_LIFT, 0, 0);

  function draw(st, coin, lift) {
    if (lift === coin.drawn) return;
    coin.drawn = lift;
    const z0 = coin.c * CS + lift;
    put(coin.el, prism(P, front, st.ring, st.inner, z0, z0 + CT));
    if (coin.ringed) coin.ringed.setAttribute("d", poly(ringAt(P, st.mark, z0 + CT)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const st of stacks) for (const coin of st.coins) { draw(st, coin, tval(coin.z, now)); if (!tdone(coin.z, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  const spots = stacks.map((st) => ({ x: P(st.x, 0, (st.n * CS) / 2)[0], top: P(st.x, 0, st.n * CS + 30)[1], bot: P(st.x, 0, 0)[1] + 16 }));
  function hit([x, y]) {
    let a = -1, best = 1e9;
    spots.forEach((s, i) => { const d = Math.abs(s.x - x); if (d < best) { best = d; a = i; } });
    return best > 15 || y < spots[a].top || y > spots[a].bot ? -1 : a;
  }

  let act = -1;
  const label = (a) => (a < 0 ? "rest" : a === SPREAD ? "spread" : a < SPREAD ? `bid ${SPREAD - a} · ${COUNT[a]}` : `ask ${a - SPREAD} · ${COUNT[a]}`);
  function setActive(a) {
    if (a === act) return;
    const now = performance.now();
    act = a;
    for (const st of stacks) for (const coin of st.coins) {
      const on = st.s === a, top = coin.c === st.n - 1;
      const to = on ? coin.c * FAN + (top ? TOP : 0) : a < 0 && coin === restCoin ? REST_LIFT : 0;
      tset(coin.z, to, now, on ? (st.n - 1 - coin.c) * stag : 0);
      coin.el.sil.classList.toggle("hi", a < 0 ? coin === restCoin : on && top);
    }
    read.textContent = label(a);
    B.wake();
  }
  restCoin.el.sil.classList.add("hi");

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "coins",
  means: "An order book in coins, bids and asks either side of the spread: the stack under the pointer fans open, top coin first.",
  rules: [1, 2, 8, 10],
  range: [0, 35, 70],
  mount,
});
