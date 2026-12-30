import { THREE, terrain, swarm, group, ball, cyl, mat, glow, noise, smooth, lerp, clamp, rnd, reseed, fa, Beast, prop, skinOf } from '../kit.js';

export const needs = ['clownfish', 'tang', 'turtle', 'coral_branch', 'coral_brain', 'coral_fan', 'coral_tube', 'anemone'];

export default function reef() {
  reseed(103);
  const g = group(); let tt = 0, bleach = 0, grow = 1, big = 0;
  const h = (x, z) => -2.1 + .9 * Math.exp(-(x * x / 9 + (z + .8) ** 2 / 3)) + .1 * noise(x * 1.4, z * 1.4);
  g.add(terrain({ h, base: -3.2, color: (x, z, y) => y > -1.6 ? '#d9b98a' : '#f0d9a0', layers: [['#e2bf84', 1], ['#b98a5b', .6]] }));
  const sea = terrain({ x0: -4.985, x1: 4.985, z0: -3.485, z1: 3.485, nx: 34, nz: 24, base: -2.6, h: (x, z) => 2.1 + .06 * Math.sin(x * 2 + tt * 1.6) + .05 * Math.sin(z * 2.6 + tt * 1.3), color: () => '#58c4ea', layers: [['#3fb2df', 1]], material: { transparent: true, opacity: .1, roughness: .2, depthWrite: false } }); g.add(sea);
  // مرجان‌ها: هر گروه یک رنگ که با گرما سفید می‌شود
  const corals = [], put = (o, x, z, m, c) => { o.position.set(x, h(x, z) - .05, z); o.userData.m = m; o.userData.c = new THREE.Color(c); o.userData.k = rnd(.75, 1.15); corals.push(o); g.add(o); };
  const coral = (kind, x, z, c, k, ry = 0) => { const m = skinOf('coral', c), o = group(prop(kind, { coral: m })); o.children[0].scale.setScalar(k); o.children[0].rotation.y = ry; put(o, x, z, m, c); };
  const C = ['#ff5f7a', '#ffb52e', '#a765e0', '#ff7f3f', '#e84fa0', '#5fd08a'];
  [[-2.6, -.6, 0, .82], [-.6, -1.5, 2, .95], [1.5, -.9, 1, .78], [2.9, -1.7, 4, .9], [-1.5, .7, 3, .55], [-3.6, -2, 5, .8], [4.2, -2.6, 0, .7], [-4.3, .2, 2, .5]].forEach(([x, z, c, k], i) => coral('coral_branch', x, z, C[c], k, i * 1.3));
  [[.4, .3, 4, .52], [2.4, .5, 5, .4], [-3.2, 1.1, 1, .4], [3.8, -.3, 0, .36], [-2.1, 2.2, 2, .26], [1.6, 2.4, 3, .24]].forEach(([x, z, c, k], i) => coral('coral_brain', x, z, C[c], k, i));
  [[-.2, -2.4, 2, .85], [2.1, -2.5, 0, .9], [-2.2, -2.3, 3, .8], [-4.1, -1, 4, .55]].forEach(([x, z, c, k], i) => coral('coral_fan', x, z, C[c], k, (i - 1.5) * .25));
  [[1, 1.5, 1, .8], [-.4, 1.9, 0, .7], [4.1, 1, 2, .7], [-2.6, .5, 4, .6]].forEach(([x, z, c, k], i) => coral('coral_tube', x, z, C[c], k, i * 2));
  const an = prop('anemone'); an.position.set(3.1, h(3.1, 1.5) - .02, 1.5); an.scale.setScalar(.95); g.add(an); const an2 = prop('anemone'); an2.position.set(-3.7, h(-3.7, 2.2) - .02, 2.2); an2.scale.setScalar(.6); g.add(an2);
  const clowns = [0, 1, 2].map(i => { const f = new Beast('clownfish'); f.scale.setScalar(.55 - i * .1); g.add(f); return f; });
  const school = Array.from({ length: 16 }, (_, i) => { const f = new Beast('tang', { gloss: ['#ffd52e', '#3f8fff', '#ff6f9a'][i % 3], skin: ['#ffc21a', '#2f6fe0', '#ff5f8a'][i % 3] }); f.scale.setScalar(rnd(.36, .56)); f.q = { a: rnd(6.28), r: rnd(1.6, 3.6), y: rnd(-.5, 1.5), v: rnd(.18, .4) * (i % 2 ? 1 : -1) }; g.add(f); return f; });
  const turtle = new Beast('turtle'); turtle.scale.setScalar(.95); g.add(turtle);
  // پولیپ غول‌پیکر برای دیدن از نزدیک
  const poly = group(), pt = []; { const pm = mat('#ff9aac'); poly.add(cyl(.75, .85, .5, '#fff3e0', 0, .25, 0, 12), cyl(.42, .5, .95, pm, 0, .9, 0, 14)); const mouth = cyl(.16, .2, .06, '#c9446a', 0, 1.4, 0, 10); poly.add(mouth); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, q = group(cyl(.035, .085, .8, pm, 0, .4, 0, 7), ball(.07, '#ffffff', 0, .82, 0, 1)); q.position.set(Math.cos(a) * .36, 1.35, Math.sin(a) * .36); q.a = a; poly.add(q); pt.push(q); } for (let i = 0; i < 26; i++) { const a = rnd(6.28), y = rnd(.55, 1.3); poly.add(ball(.045, glow('#3f9b4a'), Math.cos(a) * .48, y, Math.sin(a) * .48, 1)); } poly.position.set(0, -.9, 2.2); g.add(poly); }
  const plank = swarm({ n: 40, size: .04, material: glow('#ffe9a0'), init: p => { p.x0 = rnd(-1.8, 1.8); p.y0 = rnd(.4, 1.9); p.z0 = rnd(1.4, 3); }, step: (p, dt, t) => { p.x = p.x0 + .25 * Math.sin(t * .6 + p.i); p.y = p.y0 + .2 * Math.cos(t * .5 + p.i * 2); p.z = p.z0; p.s = big; } });
  g.add(plank); const W = new THREE.Color('#fbf6ee');
  const swim = (f, x, y, z, dx, dz, t, i) => { f.position.set(x, y, z); f.rotation.y = Math.atan2(-dz, dx); f.swim(t * 8 + i * 2, 1, 0); };
  return {
    g, home: [2, 2.6, 11.5],
    range: { label: 'دمای آب', min: 25, max: 32, step: .1, fmt: v => fa(v, 1) + ' درجه', low: 'مناسب', high: 'خیلی گرم' },
    readout: s => ['حال مرجان', bleach > .6 ? 'سفید و گرسنه' : bleach > .2 ? 'رنگ‌پریده' : 'سالم'],
    steps: [
      { t: 'مرجان، سنگ است یا گیاه؟', d: 'هیچ‌کدام! مرجان جانور است. هر «پولیپ» معمولاً از یک نخود هم کوچک‌تر است، دهانی دارد و شاخک‌هایی که غذا می‌گیرند. لکه‌های سبز، جلبک‌هایی هستند که در بدنش زندگی می‌کنند و به او قند می‌دهند.', val: 26, big: 1, cam: [1.2, 1.6, 7.6], look: [0, .3, 2.2], labels: [[0, 1.65, 2.2, 'پولیپ (خیلی بزرگ‌شده)'], [-.75, -.55, 2.3, 'خانهٔ آهکی']] },
      { t: 'شهری که خودش را می‌سازد', d: 'هر پولیپ زیر خودش خانه‌ای آهکی می‌سازد. میلیون‌ها پولیپ کنار هم شاخه، گنبد و بادبزن می‌سازند. آبسنگ‌ها در هزاران سال بزرگ می‌شوند و بیشترشان سالی چند سانتی‌متر یا کمتر رشد می‌کنند.', val: 26, build: 1, cam: [1.2, 1.4, 8.6], look: [0, -.6, 0], labels: [[-2.6, .35, -.6, 'مرجان شاخه‌ای'], [.4, -.35, .3, 'مرجان مغزی']] },
      { t: 'شلوغ‌ترین محلهٔ دریا', d: 'آبسنگ‌ها کمتر از یک درصدِ کف اقیانوس را پوشانده‌اند، ولی حدود یک‌چهارم گونه‌های دریایی به آن‌ها وابسته‌اند. دلقک‌ماهی هم لای شاخک‌های شقایق دریایی پناه می‌گیرد.', val: 27, cam: [4.2, .7, 7], look: [1.4, -.5, .4], labels: [[3.1, -.75, 1.5, 'شقایق دریایی']] },
      { t: 'آب که داغ شود', d: 'اگر آب مدتی فقط یکی‌دو درجه گرم‌تر از همیشه بماند، مرجان جلبک‌هایش را بیرون می‌کند و سفید می‌شود. هنوز زنده است، ولی گرسنه. لغزنده را عقب و جلو ببر.', val: 31.5, cam: [-1.5, 1.5, 9.5], look: [0, -.5, 0], labels: [[-.6, .6, -1.5, 'سفید شدن مرجان']] },
      { t: 'هنوز می‌شود کمک کرد', d: 'اگر آب به‌موقع خنک شود، مرجان می‌تواند رنگش را پس بگیرد. کم کردن دودِ سوخت‌ها، نریختن زباله در دریا و دست نزدن به مرجان‌ها همه کمک می‌کند. در خلیج فارس هم مرجان داریم.', val: 26, cam: [2, 2.6, 11], look: [0, -.4, 0], labels: [] },
    ],
    quiz: { q: 'مرجان چیست؟', a: ['یک جانور کوچک', 'یک سنگ رنگی', 'یک گیاه دریایی'], why: 'پولیپ‌های مرجان جانورند و خانه‌ای سنگی می‌سازند.' },
    update(dt, t, s) {
      tt = t; sea.refresh(); bleach += (smooth(28.8, 31, s.val) - bleach) * dt * .7; const st = s.steps[s.step]; big = clamp(big + (st.big ? dt : -dt) * 2.2); poly.visible = big > .01; poly.scale.setScalar(Math.max(.01, big * 1.15));
      grow = st.build ? smooth(0, 6, s.time) : lerp(grow, 1, dt * 2);
      corals.forEach((o, i) => { o.userData.m.color.copy(o.userData.c).lerp(W, bleach * .94); o.scale.setScalar(Math.max(.05, o.userData.k * smooth(i * .025, .5 + i * .03, grow))); });
      pt.forEach(q => { const w = .55 + .18 * Math.sin(t * 1.5 + q.a * 2); q.rotation.set(Math.sin(q.a) * w, 0, -Math.cos(q.a) * w); });
      clowns.forEach((f, i) => { const a = t * (.9 + i * .3) + i * 3; swim(f, 3.1 + Math.cos(a) * .42, h(3.1, 1.5) + .72 + .14 * Math.sin(t * 2 + i), 1.5 + Math.sin(a) * .35, -Math.sin(a), Math.cos(a), t, i); });
      school.forEach((f, i) => { const q = f.q, a = q.a + t * q.v, sg = Math.sign(q.v), away = 1 - bleach * (i % 4 ? 1 : 0); f.visible = away > .15; swim(f, Math.cos(a) * q.r * 1.2, q.y + .12 * Math.sin(t + i), -.3 + Math.sin(a) * q.r * .75, -Math.sin(a) * sg, Math.cos(a) * sg, t, i); });
      const a = t * .16; turtle.position.set(Math.cos(a) * 3.2, 1.05 + .15 * Math.sin(t * .8), -.6 + Math.sin(a) * 1.7); turtle.rotation.order = 'YXZ'; turtle.rotation.set(.18, Math.atan2(-1.7 * Math.cos(a), -3.2 * Math.sin(a)), .06 * Math.sin(t * .8)); turtle.paddle(t * 1.7); plank.tick(dt, t);
    },
  };
}
