import { THREE, group, ball, mat, glow, mesh, swarm, noise, smooth, lerp, clamp, rnd, reseed, fa, child, cyl } from '../kit.js';
import { makeGlobe, sunBall, moonBall } from '../globe.js';

export default function eclipse() {
  reseed(73);
  const g = group(), SX = 8, MX = 2.6, EX = -2.6;
  const sun = sunBall(1.7, SX); sun.castShadow = false; g.add(sun);
  const fl = swarm({ n: 60, size: .16, material: glow('#ff9a2a'), init: p => { p.a = rnd(6.28); p.b = Math.acos(rnd(-1, 1)); p.v = rnd(.5, 1.5); }, step: (p, dt, t) => { const r = 1.55 + .12 * Math.sin(t * p.v + p.i); p.x = SX + Math.cos(p.a) * Math.sin(p.b) * r; p.y = Math.cos(p.b) * r; p.z = Math.sin(p.a) * Math.sin(p.b) * r; p.s = .7 + .3 * Math.sin(t * p.v * 2 + p.i); p.c = p.i % 2 ? '#ffb52e' : '#ff9a2a'; } }); g.add(fl);
  const earth = makeGlobe(1.7, 44); earth.position.x = EX; earth.rotation.y = -1.2; earth.receiveShadow = true; earth.castShadow = false; earth.under.receiveShadow = true; g.add(earth);
  const moon = moonBall(.5, MX); moon.receiveShadow = false; g.add(moon);
  const shade = mesh(new THREE.CylinderGeometry(.5, .16, 3.55, 28, 1, true), glow('#05071c', { transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }), 0, 0, 0, false); shade.rotation.z = -Math.PI / 2; g.add(shade);
  const light = [[0, 1.3], [0, -1.3], [1.1, .6], [-1.1, -.6]].map(([z, y]) => { const m = swarm({ n: 9, size: .09, material: glow('#ffd84a'), init: p => { p.u = p.i / 9; }, step: (p, dt) => { p.u = (p.u + dt * .12) % 1; p.x = lerp(6.3, EX + 1.2, p.u); p.y = y; p.z = z; p.s = Math.sin(p.u * 3.14); } }); g.add(m); return m; });
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(MX - EX, .02, 6, 140), glow('#8e95e8')); orbit.position.x = EX; orbit.rotation.x = Math.PI / 2; g.add(orbit);
  let lift = 0; const cover = v => clamp(1 - Math.abs(v) / 100);
  return {
    g, home: [3, 4.5, 11], space: true, sunFrom: [12, 0, 0], ambient: .35,
    range: { label: 'ماه را جلوی خورشید ببر', min: -100, max: 100, fmt: v => lift > .4 ? 'ماه از بالا رد می‌شود' : Math.abs(v) < 4 ? 'روبه‌روی هم!' : Math.abs(v) < 97 ? 'بخشی پوشیده' : 'جدا از هم', low: 'پیش از گرفت', high: 'پس از گرفت' },
    readout: s => ['خورشیدِ پوشیده', lift > .4 ? '۰٪' : fa(Math.round(cover(s.val) * 100)) + '٪'],
    steps: [
      { t: 'سه همسفر در یک خط', d: 'گاهی ماه درست بین خورشید و زمین قرار می‌گیرد. دایرهٔ گوشهٔ صفحه نشان می‌دهد آدم‌های روی زمین چه می‌بینند.', val: -100, cam: [3,5,15.5], look: [2.7,0,0], labels: [[SX, 2.1, 0, 'خورشید'], [MX, .7, 2.3, 'ماه'], [EX, 2.1, 0, 'زمین']] },
      { t: 'یک گاز از خورشید!', d: 'ماه آرام جلوی خورشید می‌آید و انگار تکه‌ای از آن را گاز زده است. بدون عینک مخصوص گرفتگی هرگز به خورشید نگاه نکن! لغزنده را ببر و ببین. سایهٔ ماه هم به زمین نزدیک می‌شود.', val: -45, cam: [0,3,11.5], look: [.9,0,0], labels: [[.6, .5, 1.03, 'سایهٔ ماه']] },
      { t: 'تاریکی در روز', d: 'در گرفتِ کامل، روز چند دقیقه مثل غروب تاریک می‌شود، هوا خنک می‌شود و پرنده‌ها ساکت می‌شوند. آن هالهٔ سفید «تاج خورشید» است که همیشه هست، ولی نورِ زیاد نمی‌گذارد ببینیمش.', val: 0, cam: [1.5, 1.8, 8], look: [-.4, 0, 0], labels: [[EX + 1.6, .55, 0, 'اینجا روز، شب شد']] },
      { t: 'ماهِ کوچک، خورشیدِ بزرگ', d: 'خورشید حدود ۴۰۰ برابرِ ماه پهنا دارد، ولی حدود ۴۰۰ برابر هم دورتر است! برای همین در آسمان هم‌اندازه دیده می‌شوند. در ماکت، اندازه‌ها و فاصله‌ها واقعی نیستند.', val: 12, cam: [-5.5, 2.4, 6.5], look: [2, 0, 0], labels: [[SX, 2, 0, '۴۰۰ برابر دورتر'], [MX, .7, -.28, 'ماه']] },
      { t: 'چرا هر ماه نمی‌گیرد؟', d: 'چون مدار ماه کمی کج است. بیشتر وقت‌ها ماه از بالا یا پایینِ خطِ خورشید و زمین می‌گذرد و سایه‌اش به فضا می‌رود.', val: 0, up: 1, cam: [2,2.6,15], look: [2.4,.4,0], labels: [[MX, 2.75, 0, 'ماه بالاتر است'], [-1.6, 2.7, 0, 'سایه به زمین نمی‌خورد']] },
      { t: 'چشم‌هایت را نگه دار', d: 'هیچ‌وقت مستقیم به خورشید نگاه نکن، حتی وقتی بیشترش پوشیده است. عینک آفتابی کافی نیست. فقط با عینک مخصوص خورشیدگرفتگی و همراه یک بزرگ‌تر تماشا کن.', val: -30, cam: [3,6,15], look: [2.7,0,0], labels: [] },
    ],
    quiz: { q: 'در خورشیدگرفتگی چه چیزی جلوی خورشید را می‌گیرد؟', a: ['ماه', 'ابر', 'زمین'], why: 'ماه بین ما و خورشید می‌آید و سایه‌اش روی زمین می‌افتد.' },
    inset(x, w, s) {
      const m = w / 2, r = w * .24, k = lift > .4 ? 0 : cover(s.val), tot = smooth(.93, 1, k), dx = s.val / 100 * r * 2, dy = -lift * r * 1.6;
      x.clearRect(0, 0, w, w); x.save(); x.beginPath(); x.arc(m, m, m, 0, 7); x.clip();
      x.fillStyle = `rgb(${lerp(120, 14, smooth(.4, 1, k))},${lerp(196, 18, smooth(.4, 1, k))},${lerp(236, 58, smooth(.4, 1, k))})`; x.fillRect(0, 0, w, w);
      if (tot > 0) { const q = x.createRadialGradient(m, m, r * .9, m, m, r * 1.9); q.addColorStop(0, `rgba(255,255,255,${tot})`); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, w, w); }
      x.fillStyle = '#ffd23e'; x.beginPath(); x.arc(m, m, r, 0, 7); x.fill();
      x.fillStyle = tot > .5 ? '#0a0d2a' : '#39406e'; x.beginPath(); x.arc(m - dx, m + dy, r * 1.03, 0, 7); x.fill(); x.restore();
    },
    update(dt, t, s) {
      lift += ((s.steps[s.step].up ? 1 : 0) - lift) * dt * 2; const z = -s.val / 100 * 2.3, y = lift * 2.1;
      moon.position.set(MX, y, z); moon.rotation.y = .4; shade.position.set(MX - 1.78, y, z); orbit.rotation.y = -lift * .39; earth.rotation.y += dt * .02;
      fl.tick(dt, t); light.forEach(l => l.tick(dt, t));
    },
  };
}
