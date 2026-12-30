import { THREE, terrain, swarm, flow, forest, house, ball, box, cyl, glow, mat, group, mesh, noise, smooth, lerp, clamp, rnd, reseed, fa } from '../kit.js';

export default function warming() {
  reseed(31);
  const g = group(); let warm = 0, tt = 0, emit = 1, on = 0;
  const h = (x, z) => {
    const r = smooth(1, 2.3, x + .3 * noise(z, 1)), l = smooth(-1.5, -2.7, x + .4 * noise(z * .8, 6)), ice = l * (1.7 + .35 * noise(x * 1.3, z * 1.1)) * (1 - .62 * warm);
    return -1.4 + r * 1.75 + l * 1.25 + Math.max(0, ice) + .05 * noise(x * 2, z * 2);
  };
  const color = (x, z, y) => x < -1.2 ? (y > lerp(.25, .62, warm) ? (y > 1 ? '#ffffff' : '#e3f4ff') : y > 0 ? '#9b8678' : '#c9b28c') : y < .1 ? '#eccf8b' : warm > .55 && noise(x * 1.4, z * 1.4) > .15 ? '#c9b155' : noise(x * 1.6, z * 1.6) > 0 ? '#7fbf50' : '#6eae48';
  const land = terrain({ h, color, base: -2.4, nx: 60, nz: 40, layers: [['#9d7a5a', 1], ['#b98a5b', .8], ['#7a5560', .45]] });
  const sea = terrain({ x0: -4.98, x1: 4.98, z0: -3.48, z1: 3.48, nx: 30, nz: 22, base: -1.5, h: (x, z) => -.12 + warm * .5 + .035 * Math.sin(x * 2.5 + tt * 1.6) + .03 * Math.sin(z * 3 + tt), color: () => '#2f9fdc', layers: [['#2389c6', 1]], vary: .14, material: { transparent: true, opacity: .84, roughness: .3 } });
  g.add(land, sea);
  const floes = [[-.7, 1.4, .5], [-.2, -1.4, .42], [.4, 2.5, .34], [-1, -.2, .4]].map(([x, z, s]) => { const f = cyl(s, s * .9, .22, '#f4fbff', x, 0, z, 7); g.add(f); return f; });
  const city = group();
  for (const [x, z, hh, c] of [[3.1, -2.2, 1.5, '#f6d9b8'], [3.8, -2.4, 2, '#e9b9a0'], [4.4, -1.7, 1.2, '#cfe0ea'], [3.5, -1.4, .9, '#f6d9b8']]) { city.add(box(.55, hh, .55, c, x, .3 + hh / 2, z)); for (let y = .55; y < hh; y += .32) city.add(box(.57, .1, .4, '#4a86a8', x, .3 + y, z)); }
  [[2.6, .3, '#e4572e'], [2.55, 1.6, '#e4a12e'], [2.75, 2.7, '#8d5fb0']].forEach(([x, z, c]) => city.add(house(x, h(x, z), z, .85, '#fff3dc', c)));
  const plant = group(box(1, .6, .8, '#9a5b52', 0, .3, 0), cyl(.13, .18, 1.3, '#c98a7a', -.25, .95, 0), cyl(.13, .18, 1.6, '#c98a7a', .22, 1.1, 0)); plant.position.set(4, .32, .9); city.add(plant); g.add(city);
  const sun = ball(.75, glow('#ffc928'), 2.8, 7, -3, 3); sun.castShadow = false; g.add(sun);
  const smoke = swarm({ n: 50, size: .2, material: mat('#8b8590', { roughness: 1 }), init: p => { p.u = rnd(1); p.k = rnd(.6, 1.2); }, step: (p, dt, t) => { p.u += dt * .28; if (p.u > 1) { p.u = 0; p.on = Math.random() < emit; } p.x = (p.i % 2 ? 3.75 : 4.22) - p.u * p.u * .8 + .08 * Math.sin(t * 2 + p.i); p.y = 2.1 + p.u * 1.7; p.z = .9; p.s = p.on ? p.k * (.35 + p.u) * (1 - smooth(.7, 1, p.u)) : 0; } });
  // مولکول‌های گاز گلخانه‌ای
  const co2 = new THREE.BufferGeometry(); { const a = [new THREE.IcosahedronGeometry(1, 1), new THREE.IcosahedronGeometry(.75, 1).translate(1.45, 0, 0), new THREE.IcosahedronGeometry(.75, 1).translate(-1.45, 0, 0)]; const pos = [], nor = []; a.forEach(q => { pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); }); co2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); co2.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); }
  let dens = 0;
  const gas = swarm({ n: 170, geo: co2, size: .085, material: mat('#7b4fc9'), init: p => { p.x0 = rnd(-4.8, 4.8); p.z0 = rnd(-3.3, 3.3); p.y0 = rnd(3.5, 4.5); p.s = 0; p.ph = rnd(6.28); }, step: (p, dt, t) => { p.x = p.x0 + .15 * Math.sin(t * .7 + p.ph); p.y = p.y0 + .1 * Math.sin(t + p.ph); p.z = p.z0 + .12 * Math.cos(t * .6 + p.ph); p.r = t * .5 + p.ph; p.s += ((p.i / 170 < dens ? 1 : 0) - p.s) * dt * 3; } });
  const light = flow([[2.5, 6.1, -2.4], [.6, 3, .2], [-.2, .1, 1.4]], { n: 9, color: '#ffd52e', size: .14, speed: .3 }), light2 = flow([[3, 6.1, -2.4], [2.6, 3, 0], [2.3, .5, 1.1]], { n: 9, color: '#ffd52e', size: .14, speed: .3 });
  // پرتوهای گرما: بالا می‌روند و شاید برگردند
  const heat = swarm({ n: 46, size: .13, geo: new THREE.ConeGeometry(.75, 1.5, 7), material: glow('#ff4d2e'), init: p => { p.y = rnd(0, 5); p.x = rnd(-1, 4.6); p.z = rnd(-2.5, 3); p.v = 1.6; p.s = 1; }, step: (p, dt) => {
    p.y += p.v * dt; if (p.v > 0 && !p.chk && p.y > 3.9) { p.chk = true; if (Math.random() < .25 + dens * .7) p.v = -1.6; }
    if (p.y > 6 || (p.v < 0 && p.y < .1)) { p.x = -1 + Math.random() * 5.5; p.z = -2.5 + Math.random() * 5.5; p.y = 0; p.v = 1.6; p.chk = false; } p.c = p.v > 0 ? '#ff8a3a' : '#e0211b'; p.s = on * (p.y > 5 ? 6 - p.y : 1); p.sy = 1.4; p.r = p.v > 0 ? 0 : Math.PI; } });
  g.add(smoke, gas, light, light2, heat);
  const mills = [[2, -2.9], [2.2, 3.1], [4.5, 2.7]].map(([x, z]) => { const m = group(cyl(.04, .07, 1.7, '#ffffff', 0, .85, 0, 8)), r = group(); for (let i = 0; i < 3; i++) { const b = box(.1, .75, .03, '#ffffff', 0, .38, 0), q = group(b); q.rotation.z = i * 2.094; r.add(q); } r.position.set(0, 1.7, .1); m.add(r); m.rot = r; m.position.set(x, h(x, z), z); g.add(m); return m; });
  const list = []; for (let i = 0; i < 40; i++) { const x = rnd(2.3, 4.8), z = rnd(-.6, 3.3); if (Math.hypot(x - 4, z - .9) > .8 && x > 3) list.push([x, h(x, z), z, rnd(.5, .8)]); }
  const wood = forest(list, '#3f9b57', 'round'); g.add(wood); let fix = 0, painted = -1;
  const T = v => 3 * Math.log2(v / 280);
  return {
    g, home: [3.5, 5.5, 12],
    range: { label: 'دی‌اکسید کربن در هوا', min: 280, max: 700, fmt: v => fa(v) + ' در میلیون', low: 'پیش از کارخانه‌ها', high: 'خیلی زیاد' },
    readout: s => ['گرمای نهایی زمین (تقریبی)', T(s.val) < .05 ? 'مثل گذشته' : fa(T(s.val), 1) + '+ درجه'],
    steps: [
      { t: 'پتوی نامرئی زمین', d: 'نور خورشید زمین را گرم می‌کند و زمین گرما را پس می‌فرستد. گازهایی مثل دی‌اکسید کربن بخشی از این گرما را نگه می‌دارند. اگر این پتو نبود، زمین یخ‌زده بود!', val: 280, cam: [4, 4.5, 12], look: [0, 2.2, 0], labels: [[.7, 3, 0, 'نور خورشید'], [-3.2, 4.4, 0, 'گازهای گلخانه‌ای']] },
      { t: 'پتو کلفت‌تر می‌شود', d: 'سوزاندن نفت، گاز و زغال‌سنگ دی‌اکسید کربن بیشتری به هوا می‌فرستد. امروز مقدارش حدود یک‌ونیم برابرِ پیش از کارخانه‌هاست. پیکان‌های سرخ گرمایی هستند که به زمین برمی‌گردد.', val: 428, cam: [6.5, 3.6, 9.5], look: [1.6, 1.9, 0], labels: [[4, 3.7, .9, 'دود سوخت‌ها'], [1.2, 2.2, 1.5, 'گرمای برگشتی']] },
      { t: 'یخ آب می‌شود، دریا بالا می‌آید', d: 'یخِ روی خشکی که آب شود، به دریا می‌ریزد. آبِ گرم هم کمی جا بازتر می‌کند. این دو با هم سطح دریا را بالا می‌برند. در ماکت، این تغییر را بزرگ‌تر از واقعیت نشان داده‌ایم.', val: 640, cam: [-3, 4.2, 11], look: [-.8, .5, 0], labels: [[-3.7, 1.9, 0, 'یخچالِ در حال آب شدن'], [2.6, .9, 1.6, 'ساحل در خطر']] },
      { t: 'هوا هم عوض می‌شود', d: 'زمینِ گرم‌تر یعنی موج گرمای بیشتر، خشکسالی‌های سخت‌تر و باران‌های شدیدتر. جانورانی که به یخ یا مرجان وابسته‌اند، خانه‌شان را از دست می‌دهند.', val: 700, cam: [6, 4.5, 9.5], look: [1.8, .8, .4], labels: [[3.5, .9, 2.4, 'زمین خشک']] },
      { t: 'ما می‌توانیم کمک کنیم', d: 'برق از باد و خورشید، درخت‌کاری، دوچرخه و هدر ندادن غذا و انرژی دود کمتری می‌سازند. هرچه زودتر شروع کنیم، زمین کمتر گرم می‌شود.', val: 350, green: 1, cam: [6.5, 4.6, 9.5], look: [2, 1, .5], labels: [[2.2, 2.6, 3.1, 'انرژی باد'], [3.7, 1.2, 2.2, 'درخت‌های تازه']] },
    ],
    quiz: { q: 'گازهای گلخانه‌ای شبیه چه چیزی کار می‌کنند؟', a: ['یک پتو دور زمین', 'یک چتر بارانی', 'یک آهن‌ربا'], why: 'مثل پتو گرما را نگه می‌دارند. پتوی کلفت‌تر، زمینِ گرم‌تر.' },
    update(dt, t, s) {
      tt = t; const target = clamp((s.val - 280) / 420); dens = lerp(.12, 1, target); warm += (target - warm) * dt * .6;
      if (Math.abs(warm - painted) > .008) { painted = warm; land.refresh(); } sea.refresh();
      floes.forEach((f, i) => { f.position.y = -.08 + warm * .5 + .03 * Math.sin(t * 1.3 + i); f.scale.setScalar(Math.max(.01, 1 - warm * 1.15)); });
      fix += ((s.steps[s.step].green ? 1 : 0) - fix) * dt * 1.5; emit = 1 - fix; on += (1 - on) * dt;
      mills.forEach((m, i) => { m.scale.setScalar(Math.max(.001, smooth(i * .15, .6 + i * .15, fix))); m.rot.rotation.z = -t * 2.2; });
      wood.set(i => i % 3 ? smooth(.3, 1, fix) : 1);
      light.tick(dt, 1); light2.tick(dt, 1); smoke.tick(dt, t); gas.tick(dt, t); heat.tick(dt, t);
    },
  };
}
