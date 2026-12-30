import { THREE, terrain, swarm, group, mesh, box, mat, noise, smooth, lerp, clamp, rnd, reseed, tone, fa, forest, child, Beast, prop } from '../kit.js';

export const needs = ['ichthyo', 'ichthyobone'];

export default function fossil() {
  reseed(13);
  const g = group(), rockG = group(); g.add(rockG);
  const COL = ['#d9a05a', '#b5653f', '#e8c37a', '#8a5a6a', '#c98548'];
  let v = 0, top = -1.2, rise = 0, ero = 0, tt = 0;
  const FY = -.75; // جای فسیل
  const surf = (x, z) => { const y = top + .06 * noise(x * 1.5, z * 1.5); const valley = 2.6 * ero * smooth(2.9, .4, Math.abs(x - .1) + .3 * noise(z, 2)); return Math.max(-1.05, y - valley); };
  const lim = [1.75, 1.15, .55, -.05, -1.15];
  const land = terrain({ x0: -4, x1: 4, z0: -2.6, z1: .6, nx: 48, nz: 20, base: -2.4, wiggle: .03, h: surf,
    color: (x, z, y) => { if (rise > .5 && y > 1.6) return '#7db84d'; for (let i = 0; i < 5; i++) if (y > lim[i]) return COL[i]; return '#6b4a55'; },
    layers: [[COL[0], 1], ...[1, 2, 3, 4].map(i => [COL[i], (x, z, y) => lim[i - 1] + .07 * noise(x * .8, i * 9)]), ['#6b4a55', (x, z) => -1.25 + .07 * noise(x, 40)]] });
  rockG.add(land);
  const body = new Beast('ichthyo'), sk = prop('ichthyobone'); sk.mat = sk.children[0].material; body.scale.setScalar(1.15); sk.scale.setScalar(1.15); sk.position.set(0, FY, .62); sk.rotation.x = -.08; rockG.add(sk); g.add(body);
  const sea = terrain({ x0: -3.985, x1: 3.985, z0: -2.585, z1: .585, nx: 26, nz: 10, base: -1.4, h: (x, z) => 2.7 + .06 * Math.sin(x * 2 + tt * 1.5) + .04 * Math.sin(z * 3 + tt), color: () => '#4bb7e8', layers: [['#3aa7dc', 1]], material: { transparent: true, opacity: .42, roughness: .2, depthWrite: false } });
  g.add(sea);
  const grains = swarm({ n: 240, size: .035, material: mat('#ffffff'), init: p => { p.x = rnd(-3.8, 3.8); p.z = rnd(-2.4, .5); p.u = rnd(1); p.c = COL[p.i % 5]; }, step: (p, dt) => { p.u = (p.u + dt * .3) % 1; p.y = lerp(2.5, Math.max(-1.1, top), p.u); p.s = v > 14 && v < 58 ? 1 : v < 14 ? .5 : 0; } });
  g.add(grains);
  const trees = forest([[-3.3, 2.4, -1.6, .8], [-3.6, 2.4, -.7, .7], [3.4, 2.4, -1.4, .85], [3.7, 2.4, -.5, .65], [3.1, 2.4, -2.2, .7]], '#3f9b57', 'round'); trees.set(() => 0); rockG.add(trees);
  // شن‌هایی که کودک کنار می‌زند
  const NX = 15, NY = 6, dig = group(), cubes = []; const cg = new THREE.BoxGeometry(.4, .34, .3);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = mesh(cg, mat(['#d79a58', '#cb8b4c', '#e0a867'][(i * 7 + j * 3) % 3]), (i - 7) * .395, FY - .85 + j * .335, .98); c.rotation.set(rnd(-.06, .06), rnd(-.06, .06), rnd(-.06, .06)); c.userData = { cube: true, home: c.position.clone(), out: 0 }; cubes.push(c); dig.add(c); }
  rockG.add(dig); dig.visible = false;
  const kid = child('#2f8fc4', 3.35, -2.4, 1.5, 1.3); g.add(kid);
  const floor = box(8, .16, 2.4, '#b98a5b', 0, -2.48, 1.8); g.add(floor);
  let found = 0, won = false, digS = 0; const dirt = new THREE.Color('#fff6df'), stone = new THREE.Color('#a9683f');
  const MY = x => x < 15 ? 'همین حالا' : x < 60 ? fa(Math.round((x - 15) / 45 * 100)) + ' میلیون سال بعد' : x < 85 ? fa(100 + Math.round((x - 60) / 25 * 80)) + ' میلیون سال بعد' : 'امروز';
  const hitCube = c => { if (c.userData.out) return; c.userData.out = .001; found++; tone(500 + Math.random() * 300, 180, .12, .07, 'triangle'); };
  const s0 = { g, home: [2.5, 2.2, 9.5],
    range: { label: 'زمان', min: 0, max: 100, fmt: MY, low: 'دریای باستانی', high: 'امروز' },
    action: { label: 'دوباره بپوشان', name: () => 'دوباره بپوشان', only: 4, run: () => { found = 0; won = false; cubes.forEach(c => { c.userData.out = 0; c.position.copy(c.userData.home); c.scale.setScalar(1); c.visible = true; }); } },
    tap: o => o.userData.cube && cubes.filter(c => c.userData.home.distanceTo(o.userData.home) < .42).forEach(hitCube), drag: true,
    readout: s => s.step === 4 ? ['کاوش', won ? 'فسیل پیدا شد!' : fa(Math.min(100, Math.round(found / 60 * 100))) + '٪'] : null,
    steps: [
      { t: 'پایان یک زندگی', d: 'حدود ۱۸۰ میلیون سال پیش، «ایکتیوسور» در دریا شنا می‌کرد. او خزنده‌ای دریایی بود، نه ماهی و نه دایناسور. وقتی مُرد، آرام به کف دریا رسید.', val: 8, cam: [1, 1.5, 8], look: [0, .5, 0], labels: [[0, .15, .6, 'ایکتیوسور']] },
      { t: 'پتویی از گِل و شن', d: 'گِل و شن مثل برف روی او نشست و پنهانش کرد. بخش‌های نرم از بین رفت و استخوان‌ها ماند. لایه پشت لایه، میلیون‌ها سال!', val: 42, cam: [2, 1.6, 9.5], look: [0, .1, 0], labels: [[-3, .35, .7, 'لایه‌های تازه'], [.2, .05, .8, 'استخوان‌ها']] },
      { t: 'استخوان، سنگ می‌شود', d: 'وزن لایه‌ها گِل را به سنگ تبدیل کرد. آبِ پر از مواد معدنی ذره‌ذره در استخوان نفوذ کرد و جای آن را سنگ گرفت. این یعنی «فسیل».', val: 60, cam: [.6, 0, 7], look: [0, -.5, .3], labels: [[1.4, -.2, .9, 'استخوانِ سنگ‌شده']] },
      { t: 'از کف دریا تا دلِ کوه', d: 'حرکت صفحه‌های زمین کفِ دریا را بالا آورد. بعد باد و باران و رود، سنگ‌ها را ذره‌ذره بردند تا فسیل دوباره به سطح نزدیک شد.', val: 84, cam: [3, 2.6, 9.5], look: [0, .4, 0], labels: [[0, .75, 0, 'درهٔ فرسوده'], [-3, 2.95, -.5, 'کف دریای قدیم!']] },
      { t: 'حالا تو دیرین‌شناسی', d: 'انگشتت یا موس را روی شن‌ها بکش و آن‌ها را کنار بزن. دیرین‌شناس‌ها هم همین کار را با قلم‌مو و خیلی آهسته انجام می‌دهند.', val: 100, cam: [.5, .5, 8.6], look: [0, -.5, .5], labels: [] },
    ],
    quiz: { q: 'کدام بخش بدن بیشتر فسیل می‌شود؟', a: ['استخوان و دندان', 'پوست و مو', 'چشم'], why: 'بخش‌های سخت دیرتر از بین می‌روند و فرصت سنگ شدن دارند.' },
    update(dt, t, s) {
      v = s.val; tt = t;
      top = lerp(-1.15, 2.4, smooth(14, 60, v)); rise = smooth(60, 72, v); ero = smooth(70, 88, v);
      if (Math.abs(v - (this.v ?? -9)) > .15) { this.v = v; land.refresh(); }
      sea.visible = rise < .98; sea.position.y = -rise * 4.4; sea.scale.y = Math.max(.01, 1 - rise); if (sea.visible) sea.refresh();
      trees.set(() => smooth(76, 90, v));
      const sink = smooth(3, 12, v), gone = smooth(12, 26, v); body.position.set(-1.6 * (1 - sink) + .1 * Math.sin(t) * (1 - sink), lerp(1.5, FY + .05, sink), .35); body.rotation.set(sink * .15, 0, (1 - sink) * .1 * Math.sin(t * 1.4)); body.swim(t * lerp(3.4, .5, sink), lerp(1, .12, sink)); body.visible = gone < .98; body.scale.setScalar(1.15 * (1 - gone * .4));
      sk.visible = v > 12; const e = smooth(12, 26, v); sk.scale.setScalar(1.15 * Math.max(.01, .6 + .4 * e)); sk.mat.color.copy(dirt).lerp(stone, smooth(48, 66, v) * (1 - smooth(92, 100, v) * .75));
      digS += ((v > 94 ? 1 : 0) - digS) * dt * 4; dig.visible = digS > .05; dig.scale.z = Math.max(.05, digS);
      for (const c of cubes) { const u = c.userData; if (u.out && c.visible) { u.out += dt; c.position.y -= dt * (1 + u.out * 9); c.position.z += dt * 2.4; c.rotation.x += dt * 6; c.scale.setScalar(Math.max(.01, 1 - u.out * 1.1)); if (u.out > .9) c.visible = false; } }
      if (found >= 60 && !won) { won = true; tone(520, 1040, .5, .15); cubes.forEach(c => { if (!c.userData.out) c.userData.out = .001; }); }
      kid.visible = floor.visible = v > 80; kid.cheer = won ? 1 : 0; kid.position.y = -2.4 + (won ? Math.abs(Math.sin(t * 6)) * .35 : 0);
      grains.tick(dt, t);
    } };
  return s0;
}
