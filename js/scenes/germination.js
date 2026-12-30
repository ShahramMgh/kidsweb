import { THREE, terrain, group, ball, cyl, cone, mesh, loft, mat, glow, swarm, stream, flow, forest, noise, smooth, lerp, clamp, rnd, reseed, tone, fa } from '../kit.js';

export default function germination() {
  reseed(89);
  const g = group(), SY = -1.15, FZ = .62;
  let wet = .1, pour = 0, last = -1;
  const land = terrain({ x0: -4, x1: 4, z0: -3, z1: .5, nx: 44, nz: 22, base: -3.6, h: (x, z) => .05 + .07 * noise(x * 1.6, z * 1.6), color: (x, z) => noise(x * 1.8, z * 1.8) > .25 ? '#7db84d' : '#8a5f3f', layers: [['#6b452e', 1], ['#7d5237', .9], ['#96653f', .5], ['#8a7a72', .2]] }); g.add(land);
  for (let i = 0; i < 26; i++) { const r = ball(rnd(.06, .17), ['#b8a89a', '#a08c7c', '#c9b49a'][i % 3], rnd(-3.8, 3.8), rnd(-3.4, -.5), .5, 1); if (Math.abs(r.position.x) > .9) g.add(r); }
  g.add(swarm({ n: 170, size: 1, geo: new THREE.ConeGeometry(.045, .5, 4), material: mat('#ffffff'), init: p => { p.x = rnd(-3.8, 3.8); p.z = rnd(-2.9, -.4); p.y = .2; p.s = rnd(.5, 1.2); p.rz = rnd(-.3, .3); p.c = ['#69a845', '#7db84d', '#5a9a3f'][p.i % 3]; }, step: () => {} }));
  const worm = group(); const wb = Array.from({ length: 11 }, (_, i) => { const b = ball(.085, i === 7 ? '#e07a80' : '#f0a0a0', 0, 0, .58, 1); worm.add(b); return b; }); g.add(worm);
  // دانهٔ لوبیا: دو لپه و پوسته
  const seed = group(), halfs = [-1, 1].map(s => { const b = loft([[-.42, 0, .1], [-.2, .06, .24, .15], [.12, .06, .26, .16], [.42, -.02, .12]], '#f0d9a8', '#e6c98f'); b.position.z = s * .08; seed.add(b); return b; });
  const coat = loft([[-.52, 0, .1], [-.42, .01, .22, .2], [-.2, .06, .33, .29], [.12, .06, .35, .3], [.42, -.01, .22, .2], [.52, -.02, .1]], '#a8482f', '#8f3a26'); seed.add(coat); seed.position.set(0, SY, FZ); g.add(seed);
  const rm = mat('#fff3dc'), root = stream([[.05, SY - .1, FZ], [.02, SY - .6, FZ], [-.06, SY - 1.2, FZ], [.05, SY - 1.9, FZ], [0, SY - 2.3, FZ]], .06, rm); g.add(root);
  const side = [[-.5, .75], [.55, 1], [-.65, 1.3], [.6, 1.55], [-.45, 1.8], [.4, .6]].map(([dx, dy]) => { const y = SY - dy, r = stream([[0, y, FZ], [dx * .5, y - .12, FZ], [dx, y - .36, FZ], [dx * 1.35, y - .55, FZ]], .026, rm); g.add(r); return r; });
  const green = mat('#7cc04a'), stem = cyl(.055, .075, 1, green, 0, 0, FZ, 9), hook = mesh(new THREE.TorusGeometry(.16, .062, 8, 14, Math.PI), green, 0, 0, FZ); g.add(stem, hook);
  const leafGeo = () => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(.25, .38, .8, .42, 1.15, 0); sh.bezierCurveTo(.8, -.42, .25, -.38, 0, 0); const q = new THREE.ShapeGeometry(sh, 8), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.25 * Math.abs(p.getY(i)) + .1 * Math.sin(p.getX(i) * 2.6)); q.computeVertexNormals(); return q; };
  const leaves = [[.3, 0], [.3, Math.PI], [.5, .35], [.56, 2.8], [.74, -.3], [.8, 3.5], [.95, .5], [.97, 2.7]].map(([k, a], i) => { const m = mesh(leafGeo(), mat(i % 2 ? '#4fa84a' : '#5fb84f', { side: THREE.DoubleSide }), 0, 0, 0), p = group(m); m.rotation.x = Math.cos(a) < 0 ? -2.29 : -.85; p.rotation.y = a; p.k = k; p.i = i; g.add(p); return p; });
  const buds = [[.95, .4], [.88, 2.7], [.75, 5.2]].map(([k, a]) => { const f = group(); for (let i = 0; i < 5; i++) { const q = ball(.13, '#ff8fb8', Math.cos(i * 1.257) * .15, Math.sin(i * 1.257) * .15, 0, 1); q.scale.z = .4; f.add(q); } f.add(ball(.09, '#ffd23e', 0, 0, .05, 1)); f.k = k; f.a = a; g.add(f); return f; });
  const pods = [[.7, .8], [.62, 3.6], [.5, 5.6]].map(([k, a]) => { const p = loft([[0, 0, .03], [.1, -.25, .07], [.12, -.55, .08], [.02, -.85, .03]], '#8fd05a', '#79b845'); p.k = k; p.a = a; g.add(p); return p; });
  const sun = ball(.55, glow('#ffc928'), 2.9, 4.6, -1.5, 3); sun.castShadow = false; g.add(sun); const rays = flow([[2.5, 4.2, -1.2], [1.5, 3.1, -.2], [.5, 2.1, .5]], { n: 7, color: '#ffd84a', size: .1, speed: .25 }); g.add(rays);
  const drink = [-1, 1].map(s => flow([[s * 1.7, -.7, FZ], [s * 1, SY - .1, FZ], [s * .45, SY, FZ]], { n: 6, color: '#2f9fe0', size: .08, speed: .3 })), up = flow([[.13, SY - 1.7, FZ + .08], [.13, SY, FZ + .1], [.13, 1.2, FZ + .1]], { n: 9, color: '#2f9fe0', size: .06, speed: .25 }); g.add(...drink, up);
  const rain = swarm({ n: 90, size: .045, material: glow('#2f9fe0'), init: p => { p.x = rnd(-3.6, 3.6); p.z = rnd(-2.6, .4); p.u = rnd(1); p.sy = 3; p.s = 0; }, step: (p, dt) => { p.u += dt * 1.3; if (p.u > 1) { p.u = 0; p.s = pour > .1 ? 1 : 0; } p.y = lerp(4.2, .05, p.u); } }); g.add(rain);
  const dry = ['#6b452e', '#7d5237', '#96653f'].map(c => new THREE.Color(c)), mud = ['#432a1c', '#4f3323', '#6e4a30'].map(c => new THREE.Color(c));
  const H = v => 2.55 * smooth(7, 26, v), curve = k => .12 * Math.sin(k * 2.4);
  return {
    g, home: [2, 1.6, 11],
    range: { label: 'روزهای رشد', min: 0, max: 45, fmt: v => 'روز ' + fa(Math.floor(v < 12 ? v : 12 + (v - 12) * 1.5)), low: 'کاشت', high: 'لوبیای تازه' },
    action: { label: 'آب بده', run: () => { pour = 1; tone(700, 300, .3, .06); } },
    steps: [
      { t: 'دانه‌ای در خواب', d: 'درون این دانهٔ لوبیا یک گیاه خیلی کوچک خوابیده و غذای راهش هم کنارش است. دانه منتظر سه چیز است: آب، هوا و گرما.', val: 0, cam: [.6, -.6, 5.8], look: [0, -1, .4], labels: [[0, SY + .4, FZ + .2, 'دانهٔ لوبیا'], [-2.6, -1.75, .7, 'کرم خاکی']] },
      { t: 'یک نوشیدنی، بیدار شو!', d: 'دانه آب می‌نوشد، باد می‌کند و پوسته‌اش می‌ترکد. دکمهٔ «آب بده» را بزن و تیره شدن خاک را ببین.', val: 3.6, water: 1, cam: [.5, -.7, 5], look: [0, -1.1, .5], labels: [[.62, SY + .35, FZ + .2, 'پوستهٔ ترک‌خورده']] },
      { t: 'اول ریشه', d: 'اولین چیزی که بیرون می‌آید ریشه است و همیشه راهِ پایین را پیدا می‌کند، حتی اگر دانه وارونه باشد! ریشه گرانش را حس می‌کند و آب را از خاک می‌مکد.', val: 7.4, cam: [.8,-1.2,8.2], look: [0,-1.9,.4], labels: [[.2, SY - 1.1, FZ + .1, 'ریشه']] },
      { t: 'سلام به آفتاب', d: 'ساقه مثل قلاب خم می‌شود تا جوانهٔ نازک هنگام بالا رفتن از خاک زخمی نشود. دو نیمهٔ دانه را هم با خود بالا می‌آورد؛ به آن‌ها «لپه» می‌گویند. بعد راست می‌شود و برگ باز می‌کند.', val: 14.2, cam: [1.2,1,7.2], look: [0,.1,.4], labels: [[0, 1.25, FZ, 'جوانه'], [.5, .55, FZ, 'لپه‌ها']] },
      { t: 'کارخانهٔ سبز', d: 'حالا برگ‌ها با نور خورشید، آب و دی‌اکسید کربنِ هوا غذا می‌سازند. ذخیرهٔ دانه تمام شده و گیاه دیگر روی پای خودش ایستاده است.', val: 25, cam: [2.4,1.7,10.5], look: [0,.5,.3], labels: [[1.5, 3.3, 0, 'نور خورشید'], [.35, -1.9, FZ, 'آب بالا می‌رود']] },
      { t: 'از گل تا دانه', d: 'گل‌ها پس از گرده‌افشانی به غلاف تبدیل می‌شوند و درون هر غلاف چند دانهٔ تازه است. پس قصه دوباره از اول شروع می‌شود!', val: 45, cam: [2,2.2,8.6], look: [0,1.4,.3], labels: [[.6, 1.3, 1.1, 'غلاف پر از دانه']] },
    ],
    quiz: { q: 'کدام بخش گیاه اول از دانه بیرون می‌آید؟', a: ['ریشه', 'گل', 'برگ'], why: 'ریشه زودتر می‌آید تا گیاه بتواند آب بنوشد و محکم بایستد.' },
    update(dt, t, s) {
      const v = s.val; if (s.steps[s.step].water && s.time > .8 && last !== s.step) { last = s.step; pour = 1; } if (s.step !== 1) last = -1;
      pour = Math.max(0, pour - dt * .4); wet = clamp(wet + (pour > 0 ? dt * .5 : -dt * .015), .1, 1); if (Math.abs(wet - (this.w ?? -1)) > .02) { this.w = wet; dry.forEach((c, i) => land.userData.layerColors[i].copy(c).lerp(mud[i], wet)); land.refresh(); }
      const swell = smooth(.5, 3, v), open = smooth(2, 6, v), H1 = H(v), used = smooth(14, 26, v); seed.scale.setScalar((1 + .28 * swell) * (1 - .65 * used)); halfs.forEach((q, i) => { q.rotation.x = (i ? 1 : -1) * open * .5; q.position.z = (i ? 1 : -1) * (.08 + .1 * open); }); coat.scale.setScalar(Math.max(.01, 1 - open * .12)); coat.position.y = -open * .2; coat.rotation.z = open * .5; coat.visible = v < 9;
      root.grow(smooth(2.5, 10, v)); side.forEach((r, i) => r.grow(smooth(7 + i * 1.5, 14 + i * 2, v)));
      const rise = smooth(7, 11.5, v), top = lerp(SY + .1, .15, rise) + H1, straight = smooth(10, 14, v); seed.position.y = lerp(SY, .34, rise); seed.visible = used < .98; stem.visible = rise > .02; stem.scale.y = Math.max(.01, top - SY + .16); stem.position.y = (top + SY - .16) / 2; hook.visible = rise > .02 && straight < .98; hook.position.set(.16, top, FZ); hook.scale.setScalar(Math.max(.01, 1 - straight));
      leaves.forEach(p => { const u = p.i < 2 ? smooth(10.5, 15, v) : smooth(13 + p.i * 1.3, 19 + p.i * 1.4, v), y = p.i < 2 ? Math.min(top, lerp(top, .15 + H1 * p.k, smooth(14, 22, v))) : lerp(.15, top, p.k); p.position.set(0, y, FZ); p.scale.setScalar(Math.max(.001, u * (p.i < 2 ? .62 : 1.05 - p.k * .3))); p.rotation.z = .35 + .06 * Math.sin(t * 1.4 + p.i); p.visible = u > .01; });
      buds.forEach(f => { const u = smooth(28, 33, v) * (1 - smooth(37, 41, v)); f.visible = u > .01; f.scale.setScalar(Math.max(.01, u * 1.3)); f.position.set(Math.cos(f.a) * .4, lerp(.15, top, f.k) + .15, FZ + .35 + Math.sin(f.a) * .15); });
      pods.forEach(p => { const u = smooth(37, 44, v); p.visible = u > .01; p.scale.setScalar(Math.max(.01, u * 1.1)); p.position.set(Math.cos(p.a) * .3, lerp(.15, top, p.k), FZ + .35); });
      wb.forEach((b, i) => { b.position.x = -3 + i * .11 + .25 * Math.sin(t * .4); b.position.y = -2.1 + .07 * Math.sin(t * 2.4 - i * .8); });
      rays.tick(dt, v > 9 ? 1 : 0); drink.forEach(f => f.tick(dt, v > .5 && v < 7 ? wet : 0)); up.tick(dt, v > 16 ? 1 : 0); rain.tick(dt, t);
    },
  };
}
