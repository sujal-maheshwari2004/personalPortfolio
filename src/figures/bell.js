/**
 * Bell: a hotel desk bell, a domed bell on a round base with a plunger and
 * its knob. Bringing the pointer onto the bell presses the plunger, and three
 * rings of sound spread out from the dome, staggered on the 700ms lift curve:
 * front desk, please. Leaving lets the plunger up and the rings fold back in.
 * At rest one ring still hangs in the air and the knob is bright. The slider
 * is how far the rings carry.
 *
 * The pattern: a press with a spread. Tweens, a stagger outward ring by ring,
 * a hit test on the rest pose's dome, rings drawn as dashed guides in front.
 */
const { Cam, circ, facing, fit, hull, open, poly, prism, proj, ringAt, run, tdone, tset, tval, tween, unproj, mk, pointer, put, register, disposer, solid } = HL;

const BR = 30, BZ = 6, DR = 23, DZ = BZ + 1.5, PR = 2.1, KR = 5.2, PUSH = 3.2, RZ = DZ + 9, REST_RING = 0.45;
const dome = () => { const pts = []; for (let k = 0; k <= 8; k++) pts.push([DR * Math.cos((k * Math.PI) / 16), DZ + DR * Math.sin((k * Math.PI) / 16)]); return pts; };

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value;
  const C = Cam(45, 0.5, 3.3);
  const far = DR + 4 + 20;
  fit(C, [[-far, -far, 0], [far, far, 0], [far, -far, 0], [-far, far, 0], [0, 0, DZ + DR + 12]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  put(solid(g), prism(P, front, circ(BR, 40), circ(BR - 1.8, 40), 0, BZ));
  put(solid(g), prism(P, front, circ(DR + 1.5, 36), circ(DR, 36), BZ, DZ));
  // the dome: the hull of its rings, a crease at the shoulder, a seam where it meets the base
  const rings = dome().map(([r, z]) => ringAt(P, circ(Math.max(r, 0.5), 36), z));
  put(solid(g), { sil: poly(hull(rings.flat())), crease: open(ringAt(P, run(circ(DR * 0.92, 36), front), DZ + DR * 0.39)) });
  const plunger = solid(mk("g", {}, g)), knob = solid(mk("g", {}, g));
  knob.sil.classList.add("hi");
  const sound = [0, 1, 2].map(() => ({ el: mk("path", { class: "nf dash" }, g), r: tween(0), drawn: NaN }));
  const press = tween(0);
  tset(sound[0].r, REST_RING, 0, 0);

  let drawnP = NaN;
  function draw(now) {
    const d = tval(press, now);
    if (d !== drawnP) {
      drawnP = d;
      const top = DZ + DR - 0.5, kz = top + 7 - d;
      put(plunger, prism(P, front, circ(PR, 14), circ(PR - 0.9, 14), top, kz));
      put(knob, prism(P, front, circ(KR, 24), circ(KR - 1.2, 24), kz, kz + 2.4));
    }
    sound.forEach((s, k) => {
      const t = tval(s.r, now);
      if (t === s.drawn) return;
      s.drawn = t;
      // each ring sits at its share of the reach, on the side of the dome that faces us
      const r = DR + 4 + t * (k + 1) * (reach / 3);
      s.el.setAttribute("d", t < 0.02 ? "" : open(ringAt(P, run(circ(r, 48), front), RZ + k * 3)));
    });
  }

  const B = register(stage, (_dt, now) => {
    draw(now);
    return !tdone(press, now) || sound.some((s) => !tdone(s.r, now));
  });
  bag.add(B.unregister);

  let on = null;
  function ring(yes) {
    if (yes === on) return;
    on = yes;
    const now = performance.now(), step = 90;
    tset(press, yes ? PUSH : 0, now, 0);
    sound.forEach((s, k) => tset(s.r, yes ? 1 : k === 0 ? REST_RING : 0, now, (yes ? k : 2 - k) * step));
    // one bright thing: the knob at rest, the rings once it sounds
    knob.sil.classList.toggle("hi", !yes);
    sound.forEach((s) => s.el.classList.toggle("hi", yes));
    read.textContent = yes ? "bell · ding" : "rest";
    B.wake();
  }

  // hit: the rest pose's dome, on the fixed plane through its middle
  bag.add(pointer(stage, {
    move: (p) => { const [x, y] = unproj(C, p[0], p[1], DZ + DR * 0.5); ring(Math.hypot(x, y) < DR + 6); },
    leave: () => ring(false),
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { reach = v; sound.forEach((s) => (s.drawn = NaN)); B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "bell",
  means: "A hotel desk bell: the pointer on it presses the plunger, and rings of sound spread out from the dome.",
  rules: [1, 2, 4, 7],
  range: [8, 14, 20],
  mount,
});
