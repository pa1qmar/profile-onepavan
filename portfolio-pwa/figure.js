/* The hero drawing, made with Hairline (MIT, see vendor/hairline-LICENSE). Needs vendor/hairline-kernel.js. */
(() => {
'use strict';
const host = document.getElementById('stack');
if (!host || typeof HL === 'undefined') return;

/**
 * Stack: three decks on posts. The lowest carries three machines, the middle
 * one is the switch every post runs through, and the top one carries three
 * small agents. The deck under the pointer turns bright, and everything above
 * it lifts to let it be seen, staggered outwards from it. The slider is the lift.
 */
const {
  Cam, circ, disposer, facing, fit, mk, open, place, pointer, prism, proj,
  put, register, ringAt, rings, run, solid, tdone, tset, tval, tween,
} = HL;

const MID = 60, NAMES = ["systems", "integration", "agents"];
/** Each deck, from the ground up: half its side, where it rests, how thick it is. */
const DECKS = [{ h: 64, z: 0, t: 6 }, { h: 46, z: 46, t: 13 }, { h: 27, z: 92, t: 6 }];
/** The machines on the lowest deck, far to near: a tall rack, a low cabinet, a drum. */
const LOWER = [[96, 26], [26, 96], [96, 96]];
const UPPER = [[76, 46], [46, 76], [76, 76]];

const round = (x, y, R, n) => circ(R, n).map((q) => ({ ...q, u: q.u + x, v: q.v + y }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value, act = -1;

  // Fitted with the stack fully open, so nothing leaves the frame at any setting.
  const C = Cam(45, 0.5, 1.5), a0 = MID - 64, a1 = MID + 64;
  fit(C, [[a0, a0, 0], [a1, a1, 0], [a1, a0, 0], [a0, a1, 0], [MID, MID, 132]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const plate = (d, r) => rings(MID - d.h, MID - d.h, MID + d.h, MID + d.h, r, 2);
  const line = (cls, parent) => mk("path", { class: cls }, parent);

  const decks = DECKS.map((d, i) => {
    const posts = i ? (i === 1 ? LOWER : UPPER).map(() => line("nf dash", g)) : [];
    return { ...d, posts, grp: mk("g", {}, g), ring: plate(d, 13), off: tween(0), drawn: NaN };
  });
  decks.forEach((d) => { d.el = solid(d.grp); });

  // The machines never move, so they are drawn once. Their tops are where the posts begin.
  const T = DECKS[0].t, tops = [30, 15, 24].map((h) => h + T), lo = decks[0].grp;
  const box = ([x, y], w, h) => {
    const [ring, inner] = rings(x - w, y - w, x + w, y + w, 4, 1.4);
    put(solid(lo), prism(P, front, ring, inner, T, T + h));
    return ring;
  };
  const rack = box(LOWER[0], 13, 30);
  for (const z of [9, 16, 23]) mk("path", { d: open(ringAt(P, run(rack, front), T + z)), class: "nf lo" }, lo);
  box(LOWER[1], 15, 15);
  const drum = round(...LOWER[2], 14, 40);
  put(solid(lo), prism(P, front, drum, round(...LOWER[2], 12.4, 40), T, T + 24));
  for (const z of [8, 16]) mk("path", { d: open(ringAt(P, run(drum, front), T + z)), class: "nf lo" }, lo);

  // Ports along the switch's two near faces, and the three agents on the top deck.
  const ports = [];
  for (const k of [-26, -13, 0, 13, 26]) for (const side of [0, 1]) ports.push({ k, side, el: mk("circle", { r: 1.5, class: "dot m" }, decks[1].grp) });
  const agents = [[MID + 11, MID - 11], [MID - 11, MID + 11], [MID + 13, MID + 13]].map(([x, y]) => ({
    x, y, el: solid(decks[2].grp), ring: round(x, y, 6.5, 28), inner: round(x, y, 5.3, 28), eye: mk("circle", { r: 1.6, class: "dot m" }, decks[2].grp),
  }));

  function draw(now) {
    const zs = decks.map((d) => d.z + tval(d.off, now));
    decks.forEach((d, i) => {
      const z = zs[i];
      if (z === d.drawn && !(i && decks[i - 1].moved)) { d.moved = false; return; }
      d.moved = z !== d.drawn; d.drawn = z;
      put(d.el, prism(P, front, d.ring[0], d.ring[1], z, z + d.t));
      d.posts.forEach((el, k) => {
        const [x, y] = (i === 1 ? LOWER : UPPER)[k], from = i === 1 ? tops[k] : zs[1] + DECKS[1].t;
        el.setAttribute("d", open([P(x, y, from), P(x, y, z)]));
      });
      if (i === 1) for (const q of ports) place(q.el, q.side ? P(MID + q.k, MID + d.h, z + d.t / 2) : P(MID + d.h, MID + q.k, z + d.t / 2));
      if (i === 2) for (const a of agents) { put(a.el, prism(P, front, a.ring, a.inner, z + d.t, z + d.t + 11)); place(a.eye, P(a.x, a.y, z + d.t + 11)); }
    });
  }

  const B = register(stage, (_dt, now) => { draw(now); return decks.some((d) => !tdone(d.off, now)); });
  bag.add(B.unregister);

  // Static bands, cut once from the rest pose: a deck that lifts cannot leave the pointer.
  const near = (i) => P(MID + DECKS[i].h * 0.6, MID + DECKS[i].h * 0.6, DECKS[i].z + DECKS[i].t)[1];
  const cut = [(near(0) + near(1)) / 2, (near(1) + near(2)) / 2];
  const left = P(a0, a1, 0)[0] - 8, right = P(a1, a0, 0)[0] + 8;
  const hit = ([x, y]) => (x < left || x > right ? -1 : y > cut[0] ? 0 : y > cut[1] ? 1 : 2);

  /** Opens the stack at deck a; -1 lets it settle. At rest the bright edge is the switch's. */
  function pick(a, force) {
    if (a === act && !force) return;
    const now = performance.now(), from = a < 0 ? act : a;
    act = a;
    decks.forEach((d, i) => {
      const up = a < 0 ? 0 : i > a ? lift : i === a && a === 2 ? lift * 0.6 : 0;
      tset(d.off, up, now, Math.abs(i - from) * 45);
      d.el.sil.classList.toggle("hi", i === (a < 0 ? 1 : a));
    });
    read.textContent = a < 0 ? "rest" : NAMES[a];
    B.wake();
  }
  pick(-1, true);

  bag.add(pointer(stage, { move: (p) => pick(hit(p)), leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { lift = v; if (act >= 0) pick(act, true); }, pick, destroy: bag.dispose };
}

HL.inject(document);
host.setAttribute('data-hairline', 'stack');
const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, host);

// The three captions under the drawing name its decks: each lights with its deck, and opens it on hover, focus or tap.
const keys = [...document.querySelectorAll('.deck')];
const read = { set textContent(v) { keys.forEach((k, i) => k.classList.toggle('on', NAMES[i] === v)); } };
const fig = mount({ stage: host, svg, read }, 16);
keys.forEach((k, i) => {
  k.addEventListener('pointerenter', () => fig.pick(i));
  k.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') fig.pick(-1); });
  k.addEventListener('focus', () => fig.pick(i));
  k.addEventListener('blur', () => fig.pick(-1));
  k.addEventListener('click', () => fig.pick(i));
});
})();
