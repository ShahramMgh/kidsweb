import { THREE, terrain, house, forest, swarm, cloud, box, group, noise, smooth, lerp, clamp, rnd, reseed, fa, tone } from '../kit.js';

export default function flood() {
  reseed(21);
  const g = group(), rz = x => .9 * Math.sin(x * .55) + .7;
  const h = (x, z) => {
    const d = Math.abs(z - rz(x));
    return -.75 + 1.02 * smooth(.35, 1.05, d) + .05 * noise(x * 1.5, z * 1.5) + 2.3 * smooth(-1.9, -3.9, z) * (.75 + .35 * noise(x * .7, 4)) + .5 * smooth(2.6, 3.6, z);
  };
  let wet = 0;
  const color = (x, z, y) => { const d = Math.abs(z - rz(x)); return y < .02 ? '#c7a46a' : y > 1.6 ? '#7f9a55' : noise(x * 1.5, z * 1.5) > 0 ? '#86c455' : '#74b34b'; };
  const land = terrain({ h, color, base: -2.6, nx: 56, nz: 44, layers: [['#94623d', 1], ['#a87448', .9], ['#c99a63', .68], ['#77525a', .36]] });
  g.add(land);
  let level = -.45, tt = 0, rate = 0;
  const water = terrain({ x0: -4.985, x1: 4.985, z0: -3.485, z1: 3.485, nx: 50, nz: 35, base: -1.2, vary: .16, h: (x, z) => level + (.03 + rate * .035) * (Math.sin(x * 3 + tt * 4) + Math.sin(z * 4 + x - tt * 3) * .6), color: () => new THREE.Color('#3fa9dd').lerp(new THREE.Color('#a98058'), rate * .75), layers: [['#3b93bd', 1]], material: { transparent: true, opacity: .86, roughness: .35 } });
  g.add(water);
  const hs = [[-3.6, -.9, '#e4572e'], [-2.3, -1.3, '#3f7fbf'], [-.9, -1.15, '#e4a12e'], [.6, -1, '#8d5fb0'], [2, -.9, '#e4572e'], [3.4, -1.2, '#3f7fbf'], [-2.9, 2.2, '#e4a12e'], [1.1, 2.65, '#e4572e']];
  hs.forEach(([x, z, c]) => g.add(house(x, h(x, z), z, .95, '#fff3dc', c)));
  const safe = house(3.2, h(3.2, -3), -3, 1.1, '#ffffff', '#2f9e62'); g.add(safe);
  const bridge = box(.55, .08, 2.5, '#a86d3c', -.5, .42, rz(-.5)); g.add(bridge);
  const list = []; for (let i = 0; i < 90; i++) { const x = rnd(-4.8, 4.8), z = rnd(-3.4, -2); list.push([x, h(x, z), z, rnd(.4, .7)]); }
  for (let x = -4.7; x < 4.8; x += .32) for (const s of [-1, 1]) { const z = rz(x) + s * rnd(1.05, 1.35); if (z < 3.4 && Math.abs(x + .5) > .5 && !hs.some(q => Math.hypot(q[0] - x, q[1] - z) < .55)) list.push([x, h(x, z), z, rnd(.55, .85)]); }
  const wood = forest(list, '#2f9150', 'round'); wood.set(() => 0); g.add(wood);
  const clouds = [[-3, 4.3, -.5, 1.4], [0, 4.6, -1, 1.6], [3, 4.3, 0, 1.4], [1.3, 4.4, 1.4, 1.1], [-1.6, 4.2, 1.6, 1.1]].map(([x, y, z, s]) => { const c = cloud(s); c.position.set(x, y, z); c.userData.s = s; g.add(c); return c; });
  const rain = swarm({ n: 420, size: .035, material: new THREE.MeshBasicMaterial({ color: '#2b86c8' }), init: p => { p.x = rnd(-4.7, 4.7); p.z = rnd(-3.2, 3.2); p.u = rnd(1); p.sy = 5; p.s = 0; }, step: (p, dt) => { p.u += dt * 1.7; if (p.u > 1) { p.u = 0; p.s = Math.random() < rate ? 1 : 0; } p.y = lerp(3.9, Math.max(level, h(p.x, p.z)), p.u); } });
  g.add(rain);
  let trees = 0, grow = 0, last = -1; const W = new THREE.Color('#fff'), D = new THREE.Color('#5d6a80'), dry = new THREE.Color('#94623d'), mud = new THREE.Color('#4a3226'), dry2 = new THREE.Color('#a87448'), mud2 = new THREE.Color('#5a4032');
  const act = { label: 'جنگل بکار', run: () => { trees = trees ? 0 : 1; act.label = trees ? 'جنگل را بردار' : 'جنگل بکار'; tone(330, trees ? 660 : 200, .3); } };
  return {
    g, home: [4.5, 6, 10],
    range: { label: 'شدت باران', min: 0, max: 100, fmt: v => fa(v) + '٪', low: 'نم‌نم', high: 'سیل‌آسا' },
    action: act,
    steps: [
      { t: 'رود آرام', d: 'رود در بستر خودش جاری است و روستا کنار آن خشک و امن است. زمین صاف دو طرف رود «دشت سیلابی» نام دارد. خاکش عالی است، ولی این اسم را بی‌دلیل نگرفته!', val: 4, cam: [4, 6, 9.5], look: [0, 0, 0], labels: [[1.8, .1, rz(1.8), 'رود'], [-3.2, .7, .6, 'دشت سیلابی']] },
      { t: 'باران بند نمی‌آید', d: 'وقتی باران شدید یا طولانی باشد، خاک مثل اسفنجِ خیس پُر می‌شود و دیگر آب را نمی‌مکد. رنگ خاک را در دیوارهٔ ماکت ببین.', val: 50, cam: [2.5, 2.6, 10], look: [0, 0, 1], labels: [[-1.6, -.1, 3.55, 'خاکِ سیراب']] },
      { t: 'رود از بستر بیرون می‌زند', d: 'همهٔ آبِ تپه‌ها به رود می‌ریزد. سطح آب بالا می‌آید و از لبه‌ها می‌گذرد. سیل قوی است: آبی که تا زانو برسد هم می‌تواند آدم را بیندازد.', val: 100, cam: [5, 4.4, 9], look: [.3, .1, 0], labels: [[.6, .95, -1, 'سیل در روستا']] },
      { t: 'جنگل، نگهبان روستا', d: 'دکمهٔ «جنگل بکار» را بزن. ریشه‌ها خاک را نگه می‌دارند و کمک می‌کنند آب آهسته‌تر به رود برسد، پس سطح سیل پایین‌تر می‌ماند.', val: 85, plant: 1, cam: [3, 5.6, 9.5], look: [0, .2, -.3], labels: [[-1.5, 1.7, -2.8, 'درخت‌ها آب را کُند می‌کنند']] },
      { t: 'به جای بلند برو', d: 'اگر هشدار سیل شنیدی، با بزرگ‌ترها سریع به زمین بلند برو. هیچ‌وقت وارد آبِ سیل نشو، نه پیاده و نه با ماشین.', val: 75, cam: [5.5, 4.6, 5.5], look: [2.6, .9, -2.4], labels: [[3.2, 3, -3, 'جای امن و بلند']] },
    ],
    quiz: { q: 'چرا جنگل خطر سیل را کمتر می‌کند؟', a: ['چون به خاک کمک می‌کند آب را نگه دارد و کُند کند', 'چون باران را از بین می‌برد', 'چون رود را می‌بندد'], why: 'خاک جنگل مثل اسفنج است و آب آهسته‌تر به رود می‌رسد.' },
    update(dt, t, s) {
      if (s.step !== last) { if (s.step < 3) { trees = 0; act.label = 'جنگل بکار'; } last = s.step; }
      if (s.steps[s.step].plant && s.time > 3 && s.time < 3.1 && !trees) act.run();
      tt = t; rate += (s.val / 100 - rate) * dt * 2; wet += (smooth(.15, .6, rate) - wet) * dt * .6; grow += (trees - grow) * dt * 1.6;
      const target = -.45 + 1.08 * Math.pow(rate, 1.3) * (1 - .5 * grow); level += (target - level) * dt * .7;
      wood.set((i) => smooth(i / list.length * .6, .4 + i / list.length * .6, grow));
      land.userData.layerColors[0].copy(dry).lerp(mud, wet); land.userData.layerColors[1].copy(dry2).lerp(mud2, smooth(.3, 1, wet)); if (Math.abs(wet - (this.w ?? -1)) > .01) { land.refresh(); this.w = wet; }
      water.refresh(); rain.tick(dt, t);
      clouds.forEach((c, i) => { c.userData.m.color.copy(W).lerp(D, rate); c.scale.setScalar(c.userData.s * (.35 + .65 * smooth(0, .4, rate))); c.position.y += Math.sin(t + i) * .001; });
    },
  };
}
