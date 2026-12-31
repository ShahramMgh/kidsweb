import { terrain, swarm, flow, forest, ball, cloud, cone, mat, glow, group, mesh, noise, smooth, lerp, clamp, rnd, reseed, fa, THREE, lawn } from '../kit.js';

export default function water() {
  reseed(5);
  const g = group();
  const rz = x => 1.1 + .55 * Math.sin(x * 1.3);
  const h = (x, z) => {
    const land = smooth(1.7, -.4, x + .35 * noise(z, 3)), d = Math.abs(z - rz(x));
    let y = lerp(-1.5, .28, land) + .06 * noise(x * 2, z * 2);
    y += 3.1 * Math.exp(-((x + 3.3) ** 2 / 1.5 + (z + .9) ** 2 / 2.6)) + 1.7 * Math.exp(-((x + 1.7) ** 2 / 1 + (z + 2.3) ** 2 / 1.2));
    return y - .2 * land * Math.exp(-(d * d) / .05) * smooth(-4.6, -3, x);
  };
  const color = (x, z, y) => {
    if (y < .06 && x > .2) return y > -.25 ? '#f0d38a' : '#d8b878';
    if (Math.abs(z - rz(x)) < .2 && x > -3.6) return '#3aa7e0';
    if (y > 2.1 + .3 * noise(x * 3, z * 3)) return '#ffffff';
    if (y > 1.2) return '#8c7a78';
    return noise(x * 1.6, z * 1.6) > .1 ? '#6fb64b' : '#5da544';
  };
  g.add(terrain({ h, color, base: -2.6, nx: 64, nz: 44, layers: [['#7b5236', 1], ['#a9764a', .9], ['#4b9fd0', (x, z, y) => Math.min(y - .3, -.75 + .12 * noise(x, 2))], ['#6b5a66', (x, z, y) => Math.min(y - .1, -1.35 + .1 * noise(x * 1.2, 8))]] }), lawn(h, { x1: .8, n: 420, color: '#66ad48', size: .62, ok: (x, z, y) => y > .16 && y < 1.1 && Math.abs(z - rz(x)) > .32 }));
  let wt = 0, heat = .5, amt = [0, 0, 0, 0, 0], cx = 2.6, size = 0, dark = 0;
  const sea = terrain({ x0: .1, x1: 4.99, z0: -3.49, z1: 3.49, nx: 26, nz: 30, base: -1.7, h: (x, z) => .02 + .05 * Math.sin(x * 2.4 + wt * 1.6) + .04 * Math.sin(z * 2 + x + wt * 1.2), color: () => '#2f9fdc', layers: [['#1f86c4', 1]], vary: .14, material: { transparent: true, opacity: .8, roughness: .3 } });
  g.add(sea);
  const sun = ball(.7, glow('#ffc928'), 3.6, 5, -2.4, 3); sun.castShadow = false;
  const rays = group(); for (let i = 0; i < 12; i++) { const c = cone(.1, .42, glow('#ffc928'), 0, 0, 0, 4), a = i / 12 * 6.283; c.position.set(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0); c.rotation.z = a - Math.PI / 2; c.castShadow = false; rays.add(c); }
  rays.position.copy(sun.position); g.add(sun, rays);
  const list = []; for (let i = 0; i < 110; i++) { const x = rnd(-4.8, .3), z = rnd(-3.3, 3.3), y = h(x, z); if (y > .15 && y < 1.3 && Math.abs(z - rz(x)) > .4) list.push([x, y, z, rnd(.45, .8)]); }
  g.add(forest(list));
  const vapor = swarm({ n: 100, size: .11, material: mat('#d9f3ff', { transparent: true, opacity: .8, roughness: 1 }),
    init: p => { p.x0 = rnd(.9, 4.6); p.z0 = rnd(-3, 3); p.u = rnd(1); p.k = rnd(.7, 1.4); }, step: (p, dt, t) => { p.u += dt * (.08 + .2 * heat); if (p.u > 1) { p.u = 0; p.on = Math.random() < amt[0]; } p.x = p.x0 + .15 * Math.sin(t * 2 + p.i); p.z = p.z0; p.y = .1 + p.u * 3.4; p.s = p.on ? p.k * Math.sin(p.u * 3.14) : 0; } });
  const clouds = [cloud(1), cloud(.8), cloud(.7)], off = [[0, 0, 0], [1.1, .25, -1.2], [-1, .1, -1.6]];
  g.add(...clouds);
  const up = flow([[2.6, .4, 2], [2.7, 1.8, 1.9], [2.4, 3.2, 1.2]], { n: 7, color: '#ff8a2a', size: .11, speed: .22 });
  const wind = flow([[2.2, 4.75, .6], [0, 5, .5], [-2.6, 4.8, .3]], { n: 9, color: '#ffffff', size: .11, speed: .22 });
  const pts = []; for (let x = -3.1; x < 1.4; x += .4) pts.push([x, h(x, rz(x)) + .16, rz(x)]);
  const river = flow(pts, { n: 16, color: '#ffffff', size: .07, speed: .12 });
  const under = flow([[-4.4, -.45, 3.56], [-2, -.98, 3.56], [0, -1.08, 3.56], [1.6, -1.05, 3.56]], { n: 12, color: '#0b4f8a', size: .09, speed: .09 });
  const soak = [-3.6, -2.4, -1.1].map(x => flow([[x, h(x, 3.5) + .15, 3.56], [x + .05, -.8, 3.56]], { n: 4, color: '#0b4f8a', size: .07, speed: .3 }));
  const rain = swarm({ n: 170, size: .045, material: glow('#1e88d8'), init: p => { p.x0 = rnd(-1.5, 1.5); p.z0 = rnd(-1.9, 1.4); p.u = rnd(1); p.sy = 3.2; p.s = 0; }, step: (p, dt) => { p.u += dt * 1.1; if (p.u > 1) { p.u = 0; p.on = Math.random() < amt[2]; } p.x = cx + p.x0; p.z = -.6 + p.z0; const gy = h(p.x, p.z), snow = gy > 2; p.y = lerp(3.7, gy, p.u); p.sy = snow ? 1 : 3.2; p.c = snow ? '#ffffff' : '#1e88d8'; p.s = p.on ? 1 : 0; } });
  g.add(vapor, up, wind, river, under, ...soak, rain);
  const W = new THREE.Color('#ffffff'), D = new THREE.Color('#78869c');
  const A = [[1, .2, 0, .4, 0], [1, .6, 0, .4, 0], [.3, 1, 1, .6, 0], [.2, 1, .7, 1, 0], [.2, .9, .5, .7, 1], [1, 1, 1, 1, 1]];
  return {
    g, home: [3.5, 5, 11.5],
    range: { label: 'گرمای خورشید', min: 0, max: 100, fmt: v => fa(v) + '٪', low: 'خنک', high: 'داغ' },
    steps: [
      { t: 'آب به آسمان می‌رود', d: 'خورشید دریا را گرم می‌کند. ذره‌های ریز آب از سطح دریا جدا می‌شوند و مثل بخاری نادیدنی بالا می‌روند. به این کار «تبخیر» می‌گویند. خورشید را داغ‌تر کن!', val: 55, cam: [6, 3.6, 10], look: [1.8, 1.4, 0], labels: [[2.7, 1.9, 2, 'تبخیر'], [3.6, 5.8, -2.4, 'خورشید']] },
      { t: 'ابر به دنیا می‌آید', d: 'آن بالا هوا سرد است. بخار روی ذره‌های ریز گرد و غبار می‌نشیند و قطره‌های خیلی کوچک می‌سازد. میلیاردها قطره کنار هم یک ابرند. نام این مرحله «میعان» است.', val: 70, cam: [5, 4.4, 10], look: [1.4, 2.6, 0], labels: [[2, 5, 0, 'میعان: بخار، قطره می‌شود']] },
      { t: 'باران و برف', d: 'باد ابر را به سمت کوه می‌برد. قطره‌ها به هم می‌چسبند و سنگین می‌شوند تا جایی که ابر نمی‌تواند نگهشان دارد. پایین باران می‌بارد و روی قلهٔ سرد، برف.', val: 60, cam: [-1, 3.8, 11], look: [-2, 1.9, 0], labels: [[-3.3, 3.4, -.9, 'برف'], [-1.5, 2.2, .6, 'باران']] },
      { t: 'سفر رود به دریا', d: 'آب باران و برفِ آب‌شده در دامنه‌ها راه می‌افتد. جوی‌ها به هم می‌رسند و رود می‌سازند و رود به دریا برمی‌گردد.', val: 45, cam: [0, 5.4, 10], look: [-1, .4, .8], labels: [[-1.4, .7, rz(-1.4), 'رود'], [2.6, .4, 1.2, 'دریا']] },
      { t: 'آبِ پنهان زیر زمین', d: 'بخشی از آب در خاک فرو می‌رود و لای سنگ‌ها ذخیره می‌شود. به آن «آب زیرزمینی» می‌گویند. چاه‌ها و چشمه‌ها از همین آب پُر می‌شوند.', val: 45, cam: [-2, .4, 10], look: [-1.3, -.4, 2], labels: [[-1.4, -1.05, 3.6, 'آب زیرزمینی']] },
      { t: 'چرخه‌ای که تمام نمی‌شود', d: 'آبی که امروز می‌نوشی شاید میلیون‌ها سال پیش نوشیدنی یک دایناسور بوده! آب زمین مدام می‌چرخد و از نو استفاده می‌شود.', val: 75, cam: [3.5, 5, 11.5], look: [-.2, 1.4, 0], labels: [[2.7, 1.8, 2, 'تبخیر'], [-1, 5.2, 0, 'ابر'], [-3, 2, 1.4, 'بارش'], [.3, .5, 1.4, 'رود']] },
    ],
    quiz: { q: 'چرا آب دریا بخار می‌شود؟', a: ['چون خورشید گرمش می‌کند', 'چون ماهی‌ها تکانش می‌دهند', 'چون شور است'], why: 'گرمای خورشید به ذره‌های آب انرژی می‌دهد تا جدا شوند و بالا بروند.' },
    update(dt, t, s) {
      heat = s.val / 100; const a = A[s.step] || A[5]; a.forEach((v, i) => { amt[i] = i === 0 ? v * heat * 1.3 : v; });
      wt = t; sea.refresh();
      const over = s.step >= 2, tx = s.step === 5 ? -.6 + 2.4 * Math.cos(t * .35) : over ? -2.6 : 2;
      cx += (tx - cx) * dt * .8; size += (amt[1] * (.55 + .6 * heat) - size) * dt; dark += ((over ? .75 * amt[2] : 0) - dark) * dt;
      clouds.forEach((c, i) => { c.position.set(cx + off[i][0], 4.1 + off[i][1] + .08 * Math.sin(t + i), off[i][2]); c.scale.setScalar(Math.max(.01, size * [1.15, .95, .85][i])); c.userData.m.color.copy(W).lerp(D, dark); });
      sun.scale.setScalar(.75 + heat * .5); rays.scale.setScalar(.75 + heat * .5); rays.rotation.z = t * .2;
      vapor.tick(dt, t); up.tick(dt, s.step === 0 || s.step === 1 || s.step === 5 ? heat : 0); wind.tick(dt, s.step === 2 ? 1 : 0); river.tick(dt, amt[3]); under.tick(dt, amt[4]); soak.forEach(f => f.tick(dt, amt[4])); rain.tick(dt, t);
    },
  };
}
