import { THREE, terrain, forest, swarm, flow, cloud, group, ball, mat, glow, child, noise, smooth, lerp, clamp, rnd, reseed, fa } from '../kit.js';

export default function glacier() {
  reseed(101);
  const g = group(); let cold = .1, carve = 0, tt = 0, lakeY = -.9; const mor = -3.7;
  const axis = x => .1 + 2.7 * Math.pow(smooth(-3.5, 5.2, x), 1.15) - .55 * carve * Math.exp(-((x + 1.2) ** 2) / 1.6) + .12 * Math.sin(x * 2.1);
  const bed = (x, z) => { const d = Math.max(0, -z), v = d * .95, u = 3.1 * Math.pow(smooth(.75, 2.9, d), 1.2), amp = smooth(-5.2, -2.6, x); return axis(x) + lerp(v, u, carve) * amp * (1 + .18 * noise(x * 1.2, z)) + .05 * noise(x * 2, z * 2); };
  const snout = () => lerp(4.4, -3.6, smooth(.12, 1, cold));
  const iceY = x => { const s = snout(); return axis(x) - .05 + 1.25 * Math.sqrt(smooth(s, s + 4.2, x)) * lerp(.5, 1.1, cold) - (x < s ? .3 : 0); };
  const land = terrain({ z0: -5, z1: 0, nx: 70, nz: 40, base: -2.3, h: bed, color: (x, z, y) => { const line = lerp(3.6, 1.3, cold); if (y > line + .35 * noise(x * 2, z * 2)) return noise(x * 1.8, z * 1.8) > 0 ? '#eaf1f7' : '#dbe6f0'; return y > 1.9 ? '#8c7f86' : noise(x * 1.5, z * 1.5) > .1 ? '#7bb24e' : z > -1 ? '#a3937f' : '#6ba247'; }, layers: [['#8d7a72', 1], ['#a98d78', .75], ['#6d5663', .42]] });
  const ice = terrain({ z0: -3.4, z1: -.012, nx: 70, nz: 22, base: -2, vary: .16, h: (x, z) => iceY(x) + .05 * noise(x * 4, z * 3) - (Math.abs(((x + tt * .12) % .9) - .45) < .05 && z > -2.2 ? .12 : 0), color: (x, z, y) => noise(x * 2, z * 2) > .2 ? '#ffffff' : '#dff3fc', layers: [['#eaf8ff', 1], ['#a9dcf2', (x, z, y) => y - .22], ['#6fbde4', (x, z, y) => y - .62]], material: { roughness: .35 } });
  // بخشی از یخ که زیر بستر است پشت دیوارهٔ سنگ پنهان می‌ماند
  g.add(land, ice);
  const lake = terrain({ x0: -3.4, x1: .8, z0: -2.2, z1: -.005, nx: 12, nz: 8, base: -1, h: (x, z) => lakeY + .02 * Math.sin(x * 4 + tt * 2), color: () => '#3aa9d8', layers: [['#2b93c6', 1]], material: { transparent: true, opacity: .88, roughness: .3 } });
  g.add(lake);
  const list = []; for (let i = 0; i < 70; i++) { const x = rnd(-4.8, -.5), z = rnd(-4.8, -1.7); const y = bed(x, z); if (y < 1.9) list.push([x, y, z, rnd(.45, .8)]); } const wood = forest(list); g.add(wood);
  const cl = [[3.4, 5.4, -3, 1.2], [1.6, 5.7, -3.6, 1]].map(([x, y, z, s]) => { const c = cloud(s, '#e6eef6'); c.position.set(x, y, z); g.add(c); return c; });
  const snow = swarm({ n: 150, size: .045, material: glow('#ffffff'), init: p => { p.x = rnd(.6, 4.8); p.z = rnd(-4.6, -.2); p.u = rnd(1); }, step: (p, dt, t) => { p.u = (p.u + dt * .28) % 1; p.y = lerp(5.3, Math.max(iceY(p.x), bed(p.x, p.z)), p.u); p.s = p.i / 150 < cold * 1.2 ? 1 : 0; } });
  // سنگ‌هایی که یخ با خودش می‌برد
  const rocks = swarm({ n: 34, size: .1, geo: new THREE.DodecahedronGeometry(1), material: mat('#6b5a58'), shadow: true, init: p => { p.u = rnd(1); p.z = p.i % 2 ? rnd(-.5, -.1) : rnd(-2.1, -.5); p.k = rnd(.6, 1.6); p.low = p.i % 2; }, step: (p, dt) => { p.u = (p.u + dt * .035 * (.4 + cold)) % 1; const s = snout(); p.x = lerp(4.6, s + .1, p.u); p.y = p.low ? axis(p.x) + .1 : iceY(p.x) + .03; if (p.low) p.z = .03; p.s = p.k * smooth(0, .1, p.u) * smooth(.38, .55, cold); } });
  const till = swarm({ n: 46, size: .15, geo: new THREE.DodecahedronGeometry(1), material: mat('#7d6a62'), shadow: true, init: p => { p.a = rnd(1); p.k = rnd(.5, 1.4); p.q = rnd(-.3, .3); }, step: p => { p.x = mor + p.q; p.z = -.1 - p.a * 1.7; p.y = bed(p.x, p.z) + .05; p.s = p.k * smooth(.35, .8, carve); } });
  g.add(snow, rocks, till);
  const push = flow([[4.4, 3.9, -.7], [2, 3, -.7], [0, 2.2, -.7], [-1.8, 1.6, -.7]], { n: 9, color: '#1b6fd0', size: .13, speed: .1 }); g.add(push);
  const river = flow([[-2.9, .25, .06], [-3.8, .2, .06], [-4.9, .18, .06]], { n: 6, color: '#1b86d8', size: .08, speed: .3 }); g.add(river);
  const kid = child('#f2b233', -4.4, 0, -.7, .7); g.add(kid); let painted = -9, pc = -9;
  return {
    g, home: [-1.5, 4.6, 12],
    range: { label: 'سردی هوا', min: 0, max: 100, fmt: v => fa(v) + '٪', low: 'گرم', high: 'یخبندان' },
    readout: s => ['یخچال', cold < .16 ? 'کوچک در بالای کوه' : s.val / 100 > cold + .04 ? 'پیش می‌آید' : s.val / 100 < cold - .04 ? 'عقب می‌رود' : 'آرام می‌خزد'],
    steps: [
      { t: 'برفی که آب نشد', d: 'بالای کوه آن‌قدر سرد است که برفِ زمستان تا سال بعد می‌ماند. برف تازه روی برف قدیمی می‌نشیند، آن را فشرده می‌کند و کم‌کم یخِ آبی‌رنگ می‌سازد.', val: 62, cam: [3,5.4,13.5], look: [1,2,-.8], labels: [[3.4, 4.2, -.8, 'برفِ فشرده']] },
      { t: 'رودی از یخ', d: 'یخِ سنگین زیر وزن خودش آهسته به پایین می‌خزد. بیشترِ یخچال‌ها در یک سال از چند متر تا چندصد متر جلو می‌روند. لغزنده را سردتر کن تا یخچال پیش بیاید.', val: 80, cam: [-1,5,13], look: [0,1.5,-.8], labels: [[.4, 2.9, -.5, 'مسیر حرکت یخ']] },
      { t: 'سمبادهٔ غول‌پیکر', d: 'یخچال سنگ‌ها را از کف می‌کَند و با خودش می‌برد. این سنگ‌ها مثل سمباده بستر را می‌سایند. درهٔ تنگِ V شکل کم‌کم پهن و U شکل می‌شود.', val: 100, carve: 1, cam: [-3, 2.2, 8.5], look: [-.3, 1, -.6], labels: [[-.6, 1, .1, 'سنگ‌ها زیر یخ'], [-3.7, 1.2, -.5, 'تلّ سنگ (یخ‌رُفت)']] },
      { t: 'هوا گرم می‌شود', d: 'وقتی یخ تندتر از بارش برف آب شود، یخچال عقب می‌نشیند. امروز با گرم شدن زمین بیشترِ یخچال‌های دنیا در حال کوچک شدن‌اند.', val: 30, carve: 1, cam: [-1,5,13], look: [0,1.4,-.8], labels: [[2.4, 3.2, -.6, 'لبهٔ یخ عقب رفت']] },
      { t: 'یادگار یخچال', d: 'پس از رفتن یخ، دره‌ای پهن و دریاچه‌ای فیروزه‌ای می‌ماند. گَردِ سنگ در آب است که آن را این‌قدر خوش‌رنگ می‌کند.', val: 6, carve: 1, cam: [-4,5,11.5], look: [-.4,1,-1.4], labels: [[-1.3, 1, -.8, 'دریاچهٔ یخچالی'], [.8, 2.7, -3.2, 'درهٔ U شکل']] },
    ],
    quiz: { q: 'یخچال طبیعی از چه ساخته می‌شود؟', a: ['برفی که سال‌ها روی هم فشرده شده', 'آب دریا', 'باران تابستان'], why: 'وزن برف‌های تازه، برف‌های زیرین را به یخ تبدیل می‌کند.' },
    update(dt, t, s) {
      tt = t; cold += (s.val / 100 - cold) * dt * .8; const c = s.steps[s.step].carve ? smooth(0, 5, s.time + (s.step > 2 ? 9 : 0)) : 0; carve += (c - carve) * dt * 1.5;
      if (Math.abs(cold - painted) > .008 || Math.abs(carve - pc) > .008) { painted = cold; pc = carve; land.refresh(); wood.set((i, p) => { p[1] = bed(p[0], p[2]); return 1 - smooth(.35, .75, cold) * (p[0] > -2.6 ? 1 : .4); }); }
      ice.refresh(); lakeY = lerp(-1, axis(-2.9) + .12, carve * smooth(1.2, 3.2, snout())); lake.visible = lakeY > -.6; if (lake.visible) lake.refresh();
      snow.tick(dt, t); rocks.tick(dt, t); till.tick(dt, t); push.tick(dt, s.step === 1 ? 1 : 0); river.tick(dt, cold > .1 && cold < .75 ? 1 : 0); kid.position.y = bed(-4.4, -.7); cl.forEach((q, i) => { q.position.x += Math.sin(t * .3 + i) * .001; });
    },
  };
}
