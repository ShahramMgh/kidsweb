import { THREE, terrain, swarm, flow, group, ball, cyl, mat, glow, forest, noise, smooth, lerp, clamp, rnd, reseed, rumble, fa } from '../kit.js';

export default function island() {
  reseed(107);
  const g = group(), HX = 3.4, V = 1.55, BORN = [0, 1.9, 3.8]; let age = 0, tt = 0, seen = -9;
  const st = BORN.map(() => ({ x: HX, H: 0, coral: 0 }));
  const calc = () => BORN.forEach((b, i) => { const a = age - b, q = st[i]; q.x = HX - V * Math.max(0, a - .55); const up = smooth(0, 1.35, a), old = Math.max(0, a - 1.5); q.H = up * 3.25 * Math.exp(-old * .16) - old * .12; q.old = old; q.coral = smooth(2.2, 3.6, a); });
  const h = (x, z) => { let y = -1.75 + .1 * noise(x, z); st.forEach((q, i) => { if (q.H <= 0) return; const r = Math.hypot(x - q.x, z * 1.05) * (1 + .1 * noise(x * 1.2 + i * 5, z * 1.2)); let k = q.H * Math.exp(-Math.pow(r / 1.02, 1.55)); if (q.old < 1) k -= .28 * Math.exp(-Math.pow(r / .2, 4)) * (1 - q.old); y = Math.max(y, -1.75 + k); if (q.coral > 0) y = Math.max(y, -1.75 + 1.98 * q.coral * Math.exp(-Math.pow(Math.abs(r - .95) / .27, 3))); }); return y; };
  const col = (x, z, y) => { if (y < -.25) return y > -1.4 ? '#8a7a78' : '#7d6a70'; let q = st[0], d = 99; st.forEach(s => { const k = Math.abs(x - s.x); if (k < d && s.H > 0) { d = k; q = s; } }); const r = Math.hypot(x - q.x, z); if (q.coral > .4 && r > .7) return '#ffeec0'; if (y < .1) return '#f0d38a'; if (q.old < .25) return y > .9 ? '#3f3038' : '#5c4650'; return y > 1.05 ? '#7a6a58' : noise(x * 3, z * 3) > 0 ? '#5fae48' : '#4c9a42'; };
  calc(); const land = terrain({ x0: -6.5, x1: 5.5, z0: -2.4, z1: 2.4, nx: 100, nz: 40, base: -3.2, h, color: col, layers: [['#6b5560', 1], ['#54424f', (x, z, y) => Math.min(y - .1, -2.1 + .06 * noise(x, 1))]] }); g.add(land);
  const sea = terrain({ x0: -6.485, x1: 5.485, z0: -2.385, z1: 2.385, nx: 60, nz: 20, base: -2.6, h: (x, z) => .03 * Math.sin(x * 3 + tt * 1.8) + .03 * Math.sin(z * 4 + tt * 1.4), color: () => '#2f9fdc', layers: [['#1f86c4', 1]], vary: .14, material: { transparent: true, opacity: .74, roughness: .3 } }); g.add(sea);
  // گوشته و ستون داغ زیر صفحه
  const mantle = terrain({ x0: -6.5, x1: 5.5, z0: -2.4, z1: 2.4, nx: 40, nz: 8, base: -5.6, h: () => -3.2, color: () => '#c9402a', layers: [['#d9552f', 1], ['#c9402a', .7], ['#a83226', .34]] }); g.add(mantle);
  const hot = mat('#ffb02e', { emissive: '#ff6a10', emissiveIntensity: .85 }), plume = cyl(.36, .62, 2.4, hot, HX, -4.4, 2.25, 14), head = ball(.95, hot, HX, -3.3, 2.05, 3); head.scale.set(1.2, .42, .6); const pipe = cyl(.09, .13, 1, hot, HX, -2, 2.38, 9); g.add(plume, head, pipe);
  const rise = swarm({ n: 24, size: .12, material: glow('#ffe27a'), init: p => { p.u = rnd(1); p.q = rnd(-.35, .35); }, step: (p, dt) => { p.u = (p.u + dt * .16) % 1; p.x = HX + p.q * (1 - p.u * .3); p.y = lerp(-5.5, -3.1, p.u); p.z = 2.86; p.s = Math.sin(p.u * 3.14); } });
  const act = () => st.find((q, i) => age - BORN[i] > .05 && age - BORN[i] < 1.35);
  const top = q => -1.75 + q.H;
  const spray = swarm({ n: 90, size: .085, material: glow('#ff7a1c'), init: p => { p.life = 0; p.s = 0; p.y = -9; }, step: (p, dt) => { p.life -= dt; if (p.life <= 0) { p.s = 0; p.y = -9; const q = act(); if (!q || top(q) < .1 || Math.random() > .1) return; const a = Math.random() * 6.28, k = Math.random(); p.x = q.x; p.y = top(q) - .15; p.z = 0; p.vx = Math.cos(a) * k * .8; p.vz = Math.sin(a) * k * .8; p.vy = 2 + Math.random() * 1.6; p.life = 1.1; p.c = k > .5 ? '#ffc23d' : '#ff5a14'; } p.vy -= 5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s = 1; } });
  const steam = swarm({ n: 60, size: .24, material: mat('#ffffff', { transparent: true, opacity: .8, roughness: 1 }), init: p => { p.u = rnd(1); p.a = rnd(6.28); p.k = rnd(.5, 1.2); p.on = 0; }, step: (p, dt) => { p.u += dt * .28; const q = act(); if (p.u > 1) { p.u = 0; p.on = q && top(q) > -.25 ? 1 : 0; } const w = .15 + p.u * .8; p.x = (q ? q.x : HX) + Math.cos(p.a) * w + p.u * .4; p.z = Math.sin(p.a) * w; p.y = Math.max(.05, q ? top(q) : 0) + p.u * 2; p.s = p.on * p.k * Math.sin(p.u * 3.14); } });
  const belt = flow([[4.6, -2.75, 2.5], [1, -2.75, 2.5], [-3, -2.75, 2.5], [-6, -2.75, 2.5]], { n: 14, color: '#ffffff', size: .13, speed: .07 }); g.add(rise, spray, steam, belt);
  const palms = BORN.map((_, i) => { const l = []; for (let k = 0; k < 12; k++) { const a = k * 2.4 + i, r = rnd(.45, .85); l.push([Math.cos(a) * r, 0, Math.sin(a) * r, rnd(.32, .5)]); } const f = forest(l, '#4fae48', 'palm'); f.l = l; g.add(f); return f; });
  return {
    g, home: [1, 4, 13],
    range: { label: 'گذر زمان', min: 0, max: 6.4, step: .05, fmt: v => fa(v, 1) + ' میلیون سال', low: 'کف دریا', high: 'زنجیرهٔ جزیره‌ها' },
    steps: [
      { t: 'نقطه‌ای داغ زیر اقیانوس', d: 'در بعضی جاهای زمین، ستونی از سنگِ خیلی داغ از اعماق بالا می‌آید. به بالای آن «نقطهٔ داغ» می‌گویند. سنگ نزدیک سطح ذوب می‌شود و راهی به کف دریا باز می‌کند.', val: .25, cam: [5, -.6, 11], look: [2.4, -2.3, 0], labels: [[HX, -4, 3, 'ستون سنگ داغ'], [-2, -1, 2.4, 'اقیانوس']] },
      { t: 'کوهی زیر آب', d: 'گدازه در آبِ سرد فوری سفت می‌شود و لایه‌لایه روی هم می‌نشیند. صدها هزار سال می‌گذرد و کوه آرام‌آرام قد می‌کشد، بی‌آنکه کسی از بالا ببیندش.', val: .62, cam: [5, 1.2, 9], look: [3, -1, 0], labels: [[HX, -.35, .9, 'کوه زیردریایی']] },
      { t: 'سلام دنیا!', d: 'سرانجام قله از آب بیرون می‌زند. گدازه و آب با هم بخار و انفجار می‌سازند و جزیره‌ای تازه به دنیا می‌آید. هاوایی و ایسلند هم با آتش‌فشان ساخته شده‌اند.', val: 1.25, cam: [5.5, 3, 9], look: [3, .3, 0], labels: [[HX, 2.1, 0, 'جزیرهٔ نوزاد']] },
      { t: 'نقالهٔ غول‌پیکر', d: 'صفحهٔ زمین آهسته سُر می‌خورد ولی نقطهٔ داغ سر جایش می‌ماند. جزیره از منبع گدازه دور و خاموش می‌شود و جزیرهٔ بعدی پشت سرش ساخته می‌شود.', val: 3.1, cam: [1.5, 3.6, 12.5], look: [.6, -.6, 0], labels: [[-1.4, -2.3, 2.6, 'حرکت صفحه']] },
      { t: 'جزیره پیر می‌شود', d: 'باد و موج جزیره‌های خاموش را می‌سایند و کف دریا زیرشان پایین می‌رود. اگر مرجان‌ها دورش رشد کرده باشند، در پایان حلقه‌ای مرجانی به نام «آتول» می‌ماند.', val: 6.3, cam: [-3, 4.2, 11.5], look: [-1.2, -.5, 0], labels: [[-5.4, .75, 0, 'پیرترین'], [HX - .2, 2, 0, 'جوان‌ترین']] },
    ],
    quiz: { q: 'چرا چند جزیره پشت سر هم ساخته می‌شود؟', a: ['چون صفحهٔ زمین از روی نقطهٔ داغ رد می‌شود', 'چون موج‌ها جزیره را هل می‌دهند', 'چون ماهی‌ها شن می‌آورند'], why: 'نقطهٔ داغ تقریباً سر جایش می‌ماند و صفحه مثل نقاله حرکت می‌کند.' },
    update(dt, t, s) {
      tt = t; age = s.val; calc(); if (Math.abs(age - seen) > .008) { seen = age; land.refresh(); palms.forEach((f, i) => { const q = st[i]; f.position.x = q.x; f.l.forEach(p => { p[1] = h(q.x + p[0], p[2]); }); f.set((k, p) => p[1] > .06 && q.old > 0 ? smooth(.1, .7, q.old) : 0); }); }
      sea.refresh(); const q = act(); pipe.visible = !!q; if (q) { const y = Math.min(top(q), h(q.x, 2.38)); pipe.scale.y = Math.max(.1, y + 3.1); pipe.position.set(HX, (y - 3.1) / 2, 2.38); }
      hot.emissiveIntensity = .8 + .12 * Math.sin(t * 2); rise.tick(dt, t); spray.tick(dt, t); steam.tick(dt, t); belt.tick(dt, s.step > 2 ? 1 : 0);
    },
  };
}
