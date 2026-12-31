import { THREE, terrain, forest, house, child, cloud, group, ball, cone, glow, mat, mesh, swarm, flow, beam, noise, smooth, lerp, clamp, rnd, reseed, fa, lawn, scatter } from '../kit.js';

export const needs = ['flower'];

const COLORS = ['#e5383b', '#ff8a1f', '#ffd52e', '#3fb04c', '#2f8fe0', '#3f4fc0', '#8a4fc9'];
export default function rainbow() {
  reseed(83);
  const g = group(), h = (x, z) => .15 + .12 * noise(x * .7, z * .7) + .7 * smooth(2.4, 3.5, Math.abs(z)) * smooth(1, -3, x) * (1 + noise(x, z * .5));
  g.add(terrain({ h, base: -1.2, color: (x, z) => noise(x * 1.5, z * 1.5) > 0 ? '#84bf52' : '#72b048', layers: [['#7b5236', 1], ['#a9764a', .72], ['#6d5a68', .36]] }), lawn(h, { n: 520, color: '#7ab648', size: .75 }));
  { const at = []; for (let i = 0; i < 40; i++) { const x = rnd(-4.7, 4.7), z = rnd(-.4, 3.3); at.push([x, h(x, z), z, rnd(.5, .85)]); } g.add(scatter('flower', at, {}, { vary: ['petal'], colors: ['#ff8fb4', '#ffd84a', '#ffffff', '#b48cf0'], tilt: .3 })); }
  const tr = []; for (let i = 0; i < 30; i++) { const x = rnd(-4.7, 1), z = rnd(2, 3.3) * (i % 2 ? 1 : -1); tr.push([x, h(x, z), z, rnd(.5, .9)]); } g.add(forest(tr, '#3f9b57', 'round'), house(-1.4, h(-1.4, 1.1), 1.1, .95));
  const kid = child('#e4572e', 3.3, h(3.3, 0), 0, 1.5); kid.rotation.y = -Math.PI / 2; g.add(kid);
  const sun = ball(.6, glow('#ffc928'), 0, 0, 0, 3); sun.castShadow = false; g.add(sun);
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.12), BR = 3.4;
  // کمان در صفحه‌ای عمود بر پرتو خورشید
  const bow = group(), bands = COLORS.map((c, i) => { const r = BR - i * .13, m = new THREE.Mesh(new THREE.RingGeometry(r - .132, r, 90), glow(c, { transparent: true, side: THREE.DoubleSide, clippingPlanes: [clip], depthWrite: false })); bow.add(m); return m; }); bow.rotation.y = Math.PI / 2; bow.position.x = -3.4; g.add(bow);
  let vis = 0, dropS = 0;
  const clouds = [[-3.4, 5, -1.8, 1.2], [-3.1, 5.2, .2, 1.5], [-3.5, 5, 2, 1.2]].map(([x, y, z, s]) => { const c = cloud(s, '#aab6c8'); c.position.set(x, y, z); g.add(c); return c; });
  const rain = swarm({ n: 260, size: .032, material: glow('#5fb0e8'), init: p => { p.x = rnd(-4.7, -2.3); p.z = rnd(-3.2, 3.2); p.u = rnd(1); p.sy = 4.5; }, step: (p, dt) => { p.u = (p.u + dt * .9) % 1; p.y = lerp(4.6, h(p.x, p.z), p.u); p.s = 1; } }); g.add(rain);
  // یک قطرهٔ غول‌پیکر برای دیدن راه نور
  const drop = group(); drop.position.set(-.6, 2.6, 1.6); g.add(drop);
  const skin = ball(1.15, mat('#8fd3f4', { transparent: true, opacity: .38, roughness: .1, flatShading: false, depthWrite: false }), 0, 0, 0, 4); skin.castShadow = false; drop.add(skin);
  const white = glow('#ffffff'), A = [.86, .76, 0], B = [-1.13, .1, 0], E = [.62, -.97, 0];
  drop.add(beam([4.6, .76, 0], A, .06, white));
  COLORS.forEach((c, i) => { const k = (i - 3) * .035, m = glow(c), an = (48 - i * 2.4) * Math.PI / 180, e = [E[0] + k * 1.2, E[1] + k * .6, 0], b = [B[0] + .02, B[1] + k, 0]; drop.add(beam(A, b, .022, m), beam(b, e, .022, m), beam(e, [e[0] + Math.cos(an) * 3.6, e[1] - Math.sin(an) * 3.6, 0], .035, m)); });
  const rays = [-1, 0, 1].map(z => flow([[5.4, 2.6, z], [1.5, 1.9, z], [-2.8, 1.3, z]], { n: 7, color: '#ffd84a', size: .1, speed: .18 })), back = flow([[-3.3, 3.45, 0], [0, 2.3, 0], [3.1, 1.05, 0]], { n: 7, color: '#ff6a4a', size: .1, speed: .18 }); g.add(...rays, back);
  return {
    g, home: [9, 2.6, 5],
    range: { label: 'بلندی خورشید در آسمان', min: 2, max: 60, fmt: v => fa(v) + ' درجه', low: 'نزدیک افق', high: 'بالای سر' },
    readout: s => ['رنگین‌کمان', s.val > 42 ? 'پیدا نیست' : s.val > 28 ? 'کوتاه' : 'بلند و زیبا'],
    steps: [
      { t: 'آفتاب پشتِ سر، باران روبه‌رو', d: 'برای دیدن رنگین‌کمان دو چیز لازم است: بارانی که روبه‌روی توست و خورشیدی که پشت سرت می‌تابد.', val: 14, cam: [1.5, 3.4, 13], look: [.2, 2.1, 0], labels: [[-3.2, 3.6, 1.6, 'باران'], [3.3, 1.55, 0, 'تو اینجا ایستاده‌ای']] },
      { t: 'سفر نور در یک قطره', d: 'نور خورشید سفید به نظر می‌رسد، ولی همهٔ رنگ‌ها درونش پنهان‌اند. نور وارد قطره می‌شود و کمی می‌شکند، از دیوارهٔ پشتی برمی‌گردد و هنگام بیرون آمدن دوباره می‌شکند.', val: 14, drop: 1, cam: [.4, 2.8, 8.6], look: [.4, 2.1, 1.6], labels: [[2.9, 3.55, 1.6, 'نور سفید'], [-1.75, 2.85, 1.6, 'بازتاب'], [2.1, .9, 1.6, 'رنگ‌ها جدا شدند']] },
      { t: 'هر قطره یک رنگ برای تو', d: 'سرخ با زاویهٔ حدود ۴۲ درجه و بنفش با حدود ۴۰ درجه به چشم می‌رسد. پس از قطره‌های بالاتر سرخ می‌بینی و از قطره‌های پایین‌تر بنفش. میلیون‌ها قطره با هم کمان را می‌سازند.', val: 10, cam: [10, 2.3, 3], look: [-2, 1.8, 0], labels: [[-3.4, 3.35, 0, 'سرخ، بیرون'], [-3.4, 1.4, 0, 'بنفش، درون']] },
      { t: 'خورشید بالا، کمان پایین', d: 'لغزنده را بالا ببر. هرچه خورشید بالاتر برود، رنگین‌کمان پایین‌تر می‌رود. اگر خورشید بالاتر از حدود ۴۲ درجه باشد، دیگر از روی زمین دیده نمی‌شود.', val: 30, cam: [5.5,4,14], look: [.8,2.2,0], labels: [] },
      { t: 'رنگین‌کمانِ خودت را بساز', d: 'یک روز آفتابی، نزدیک غروب، پشت به خورشید بایست و با شلنگ آبِ ریز بپاش. و یک راز: هرکس رنگین‌کمانِ خودش را می‌بیند، چون هر چشم نور قطره‌های دیگری را می‌گیرد!', val: 6, cam: [9.5, 1.9, -2.6], look: [-2, 1.9, 0], labels: [] },
    ],
    quiz: { q: 'برای دیدن رنگین‌کمان خورشید باید کجا باشد؟', a: ['پشت سر ما', 'روبه‌روی ما', 'زیر پای ما'], why: 'نور از پشت سر می‌آید، در قطره‌ها برمی‌گردد و به چشم ما می‌رسد.' },
    update(dt, t, s) {
      const a = s.val * Math.PI / 180, side = s.step < 2 || s.step === 3; sun.position.set(6.2 * Math.cos(a * .8), 1.6 + 5.2 * Math.sin(a), side ? -.5 : 3.4); sun.visible = side; this.sunFrom = [10, 3 + 9 * Math.sin(a), 5];
      bow.position.y = lerp(.9, -3.4, clamp((s.val - 2) / 42)); vis += ((s.val < 43 && s.step !== 1 ? 1 : 0) - vis) * dt * 2.5; bands.forEach(b => { b.material.opacity = vis * .8; }); bow.visible = vis > .02;
      dropS += ((s.steps[s.step].drop ? 1 : 0) - dropS) * dt * 4; drop.scale.setScalar(Math.max(.001, dropS)); drop.visible = dropS > .02;
      rain.tick(dt, t); rays.forEach(r => r.tick(dt, s.step === 0 ? 1 : 0)); back.tick(dt, s.step === 2 ? 1 : 0); clouds.forEach((c, i) => { c.position.y += Math.sin(t + i) * .0008; });
    },
  };
}
