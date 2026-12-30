import { THREE, terrain, swarm, flow, forest, group, ball, cyl, box, mat, glow, noise, smooth, lerp, clamp, rnd, reseed, fa } from '../kit.js';

export default function tectonics() {
  reseed(113);
  const g = group(), RX = -2.2, TX = 2.3, D = 3.6; let run = 0, sp = .4, tt = 0, show = 0;
  // گوشته
  const hotM = ['#e8622c', '#d64c2a', '#b83728', '#8f2a2c'];
  g.add(terrain({ x0: -6.5, x1: 6.49, z0: -D / 2, z1: D / 2 - .03, nx: 60, nz: 6, base: -5, h: x => -1.55 + .75 * Math.exp(-((x - RX) ** 2) / .35), color: () => '#ff8a35', layers: hotM.map((c, i) => [c, 1 - i * .25]), wiggle: .16 }));
  // نقالهٔ کف اقیانوس: تکه‌هایی که از پشته دور می‌شوند و در گودال پایین می‌روند
  const L = .42, path = [[RX, -.62], [RX + .8, -.98], [0, -1.05], [1.2, -1.05], [TX - .35, -1.14], [TX + .35, -1.45], [TX + 1.15, -2.2], [TX + 2.1, -3.3], [TX + 2.75, -4.2]];
  const right = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(p[0], p[1], 0))), left = new THREE.CatmullRomCurve3([[RX, -.62], [RX - .8, -.98], [RX - 2, -1.05], [-6.35, -1.05]].map(p => new THREE.Vector3(p[0], p[1], 0)));
  const v = new THREE.Vector3(), q = new THREE.Vector3(), slab = (curve, len, sg) => { const n = Math.floor(len / L); return swarm({ n, geo: new THREE.BoxGeometry(L * 1.06, .52, D + .1), size: 1, material: mat('#7d6a78'), shadow: false, init: p => { p.b = p.i / n; }, step: p => { const u = (p.b + run / len) % 1; curve.getPointAt(u, v); curve.getTangentAt(u, q); p.x = v.x; p.y = v.y; p.z = 0; p.rz = Math.atan2(q.y, q.x) + (sg < 0 ? Math.PI : 0); p.s = smooth(0, .03, u) * (1 - smooth(.95, 1, u)); const k = Math.round(u * n) % 2; p.c = u * len < .5 ? '#ff7a2a' : p.i % 2 ? '#6d5c6c' : '#8a7788'; } }); };
  g.add(slab(right, right.getLength(), 1), slab(left, left.getLength(), -1)); const slabs = g.children.slice(-2);
  const sea = terrain({ x0: -6.48, x1: TX + .55, z0: -D / 2 + .02, z1: D / 2 - .02, nx: 44, nz: 14, base: -1.1, h: (x, z) => .28 + .03 * Math.sin(x * 3 + tt * 1.7) + .03 * Math.sin(z * 4 + tt), color: () => '#2f9fdc', layers: [['#2389c6', 1]], vary: .14, material: { transparent: true, opacity: .66, roughness: .3 } }); g.add(sea);
  // قاره با ردیف آتش‌فشان
  const vol = [[4.35, -.9], [4.5, .75]], hc = (x, z) => { let y = lerp(-1.5, .52, smooth(TX - .1, TX + .95, x)) + .1 * noise(x * 1.3, z * 1.3); vol.forEach(([a, b]) => { const r = Math.hypot(x - a, z - b); y += 1.55 * Math.exp(-Math.pow(r / .72, 1.4)) - .35 * Math.exp(-Math.pow(r / .17, 4)); }); return y; };
  const under = x => -1.45 - .95 * smooth(TX + .2, TX + 1.2, x);
  g.add(terrain({ x0: TX, x1: 6.5, z0: -D / 2, z1: D / 2, nx: 44, nz: 36, base: -1.62, h: hc, color: (x, z, y) => y < .3 ? '#ecd08c' : y > 1.55 ? '#4b3a40' : y > 1.05 ? '#7d5f54' : noise(x * 1.6, z * 1.6) > 0 ? '#7db84d' : '#69a845', layers: [['#b98458', 1], ['#a06a4a', .75], ['#c99566', .45], ['#6b4a4a', (x, z, y) => under(x) + .3]] }));
  const tr = []; for (let i = 0; i < 36; i++) { const x = rnd(3.2, 6.3), z = rnd(-1.6, 1.6); if (vol.every(([a, b]) => Math.hypot(x - a, z - b) > .75)) tr.push([x, hc(x, z), z, rnd(.35, .6)]); } g.add(forest(tr));
  const hot = mat('#ff7a1f', { emissive: '#ff4a10', emissiveIntensity: .9 }), well = ball(.42, hot, RX, -1.35, D / 2 - .1, 2); well.scale.set(1.2, .8, .6); const cham = ball(.3, hot, 4.5, -.75, D / 2 - .06, 2); cham.scale.z = .6; const vent = cyl(.055, .08, 1.9, hot, 4.5, .2, D / 2 + .01, 8); g.add(well, cham, vent);
  const melt = flow([[4.35, -2.7, D / 2 + .12], [4.4, -1.8, D / 2 + .12], [4.5, -.9, D / 2 + .16]], { n: 6, color: '#ffe27a', size: .1, speed: .3 });
  const conv = [[RX, 1], [RX, -1]].map(([x, s]) => { const p = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; p.push([x + s * (1.45 - 1.3 * Math.cos(a)), -3.25 + 1.3 * Math.sin(a), D / 2 + .16]); } return flow(p, { n: 15, color: '#ffe9a0', size: .12, speed: .09, closed: true }); });
  const arrows = [flow([[RX + .7, .75, 0], [TX - .6, .75, 0]], { n: 6, color: '#ffffff', size: .15, speed: .22 }), flow([[RX - .7, .75, 0], [-6, .75, 0]], { n: 6, color: '#ffffff', size: .15, speed: .22 })];
  const smoke = swarm({ n: 60, size: .2, material: mat('#8d8791', { roughness: 1 }), init: p => { p.u = rnd(1); p.a = rnd(6.28); p.k = rnd(.5, 1.2); p.w = vol[p.i % 2]; p.c = p.i % 3 ? '#8d8791' : '#aaa5ae'; p.on = 0; }, step: (p, dt) => { p.u += dt * .22; if (p.u > 1) { p.u = 0; p.on = sp > .15 ? 1 : 0; } const r = .06 + p.u * .5; p.x = p.w[0] + Math.cos(p.a) * r + p.u * .4; p.z = p.w[1] + Math.sin(p.a) * r; p.y = 1.9 + p.u * 1.5; p.s = p.on * p.k * Math.sin(p.u * 3.14); } });
  const quakes = swarm({ n: 16, size: .075, material: glow('#fff04a'), init: p => { p.u = rnd(1); p.q = rnd(.46, .8); }, step: (p, dt) => { p.u += dt * .7; if (p.u > 1) { p.u = 0; p.q = lerp(.46, .8, Math.random()); } right.getPointAt(p.q, v); p.x = v.x; p.y = v.y + .2; p.z = D / 2 + .14; p.s = show * 2 * Math.sin(p.u * 3.14); } });
  g.add(melt, ...conv, ...arrows, smoke, quakes);
  return {
    g, home: [1, 3.6, 13],
    range: { label: 'تندیِ گذر زمان', min: 0, max: 100, fmt: v => v < 2 ? 'ایست' : fa(Math.max(1, Math.round(v / 10))) + ' میلیون سال در ثانیه', low: 'ایست', high: 'خیلی تند' },
    steps: [
      { t: 'زمین پوستی تکه‌تکه دارد', d: 'لایهٔ بیرونیِ سنگیِ زمین از حدود پانزده صفحهٔ بزرگ و چندین صفحهٔ کوچک ساخته شده است. قاره‌ها و کف اقیانوس‌ها سوار این صفحه‌ها هستند.', val: 10, cam: [1,3.8,14.5], look: [0,-1.2,0], labels: [[-4.6, -.95, 1.9, 'صفحهٔ اقیانوسی'], [5.6, .3, 1.9, 'صفحهٔ قاره‌ای'], [-4.9, -3.8, 1.9, 'گوشته']] },
      { t: 'سوپی از سنگ', d: 'گوشته جامد است، ولی در میلیون‌ها سال آهسته جریان دارد: سنگ داغ بالا می‌آید و سنگ سرد پایین می‌رود. وزن صفحه‌هایی که فرو می‌روند هم بقیه را دنبال خود می‌کشد.', val: 40, cam: [-1.6, .2, 11], look: [-1.6, -2.2, 0], labels: [[RX, -2.1, 2, 'سنگ داغ بالا می‌آید']] },
      { t: 'جایی که کف دریا زاده می‌شود', d: 'در وسط اقیانوس دو صفحه از هم دور می‌شوند. ماگما شکاف را پر می‌کند و سنگ تازه می‌سازد. اقیانوس اطلس این‌طور هر سال چند سانتی‌متر پهن‌تر می‌شود.', val: 45, cam: [-1, 2.2, 8.5], look: [-1.9, -.6, 0], labels: [[RX, -.15, 1.9, 'پشتهٔ میان‌اقیانوسی']] },
      { t: 'شیرجه به درون زمین', d: 'صفحهٔ اقیانوسی سنگین‌تر است، پس زیر قاره می‌لغزد. آبی که با خود می‌برد به ذوب شدن سنگِ بالای آن کمک می‌کند و ردیفی از آتش‌فشان می‌سازد. به این کار «فرورانش» می‌گویند.', val: 45, cam: [4.5,1.8,11.5], look: [2.7,-.8,0], labels: [[TX - .1, -.55, 1.9, 'گودال ژرف'], [4.5, 2.3, .8, 'آتش‌فشان']] },
      { t: 'چرا بعضی جاها زیاد می‌لرزد؟', d: 'بیشترِ زلزله‌ها لبهٔ صفحه‌ها رخ می‌دهد؛ همان جا که به هم گیر می‌کنند. نقطه‌های زرد جای زلزله‌هاست. ایران هم بین صفحهٔ عربستان و اوراسیا فشرده می‌شود و کوه‌های زاگرس یادگار همین است.', val: 35, quake: 1, cam: [3.6,1,11], look: [2.6,-1.1,0], labels: [[TX + 1.6, -2.4, 2, 'کانون زلزله‌ها']] },
    ],
    quiz: { q: 'صفحه‌های زمین با چه سرعتی حرکت می‌کنند؟', a: ['سالی چند سانتی‌متر', 'مثل یک ماشین', 'اصلاً حرکت نمی‌کنند'], why: 'تقریباً به تندی بلند شدن ناخن؛ ولی در میلیون‌ها سال هزاران کیلومتر می‌شود.' },
    update(dt, t, s) {
      tt = t; sp += (s.val / 100 - sp) * dt * 3; run += dt * sp * .9; sea.refresh(); slabs.forEach(m => m.tick(dt, t)); show += ((s.steps[s.step].quake ? 1 : 0) - show) * dt * 3;
      conv.forEach(f => f.tick(dt * sp * 2.4, s.step === 1 || s.step === 0 ? 1 : 0)); arrows.forEach(f => f.tick(dt * sp * 2, s.step === 0 || s.step === 2 ? 1 : 0)); melt.tick(dt, s.step === 3 ? 1 : 0); smoke.tick(dt, t); quakes.tick(dt, t); hot.emissiveIntensity = .85 + .12 * Math.sin(t * 3);
    },
  };
}
