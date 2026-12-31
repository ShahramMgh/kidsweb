import { THREE, terrain, house, forest, group, box, cyl, ball, glow, mat, swarm, mesh, noise, smooth, lerp, clamp, rnd, reseed, rumble, tone, fa, child, beam, lawn } from '../kit.js';

export default function lightning() {
  reseed(79);
  const g = group(), h = (x, z) => .15 + .1 * noise(x * .8, z * .8) + .9 * smooth(-1.8, -3.6, z) * (1 + .5 * noise(x * .7, 5));
  g.add(terrain({ h, base: -1.3, color: (x, z, y) => y > .8 ? '#5a9a4c' : noise(x * 1.5, z * 1.5) > 0 ? '#78b04c' : '#689f44', layers: [['#7b5236', 1], ['#a9764a', .74], ['#6d5a68', .4]] }), lawn(h, { n: 480, color: '#6aa344', size: .7 }));
  for (const [x, z, c] of [[-3.6, .6, '#e4572e'], [-2.4, 2.2, '#3f7fbf'], [2.4, 2.3, '#e4a12e'], [3.8, .8, '#8d5fb0']]) g.add(house(x, h(x, z), z, 1.05, '#fff3dc', c));
  const tower = group(box(.95, 2.1, .95, '#d9c4b0', 0, 1.05, 0), cyl(.03, .04, .8, '#e8e8f0', 0, 2.5, 0, 6)); for (let i = 0; i < 5; i++) tower.add(box(.97, .17, .65, '#ffdf7a', 0, .35 + i * .37, 0), box(.65, .17, .97, '#ffdf7a', 0, .35 + i * .37, 0)); tower.position.set(0, .15, .2); g.add(tower);
  const wire = beam([.5, 2.2, .7], [.5, .1, .7], .025, glow('#ffe14a')); g.add(wire);
  const lone = forest([[1.7, h(1.7, -.6), -.6, 1.5]], '#3f8a4a', 'round'); g.add(lone);
  const tr = []; for (let i = 0; i < 26; i++) { const x = rnd(-4.7, 4.7), z = rnd(-3.3, -2); tr.push([x, h(x, z), z, rnd(.6, 1)]); } g.add(forest(tr));
  const car = group(box(1, .26, .5, '#e4572e', 0, .26, 0), box(.55, .22, .44, '#bfe6ff', -.05, .5, 0)); for (const [x, z] of [[-.3, .26], [.3, .26], [-.3, -.26], [.3, -.26]]) { const w = cyl(.12, .12, .08, '#2a2a38', x, .13, z, 12); w.rotation.x = Math.PI / 2; car.add(w); } car.position.set(-.6, .16, 2.6); g.add(car);
  // ابر نیمه‌شفاف تا درونش دیده شود
  let charge = 0, flash = 0, wait = 1.5, since = 99, heard = true;
  const cm = mat('#8f9ab5', { transparent: true, opacity: .5, roughness: 1, depthWrite: false }), cloud = group();
  for (const [x, y, z, r] of [[0, 5.2, 0, 1.5], [1.6, 4.9, .1, 1.2], [-1.6, 4.9, -.1, 1.25], [2.7, 4.7, 0, .8], [-2.8, 4.7, 0, .85], [.7, 6.3, -.1, 1.15], [-.7, 6.4, .1, 1.1], [0, 7.2, 0, .85]]) { const b = ball(r, cm, x, y, z, 2); b.scale.z = .8; b.receiveShadow = false; cloud.add(b); } g.add(cloud);
  const plus = new THREE.BufferGeometry(); { const a = new THREE.BoxGeometry(2, .6, .6).toNonIndexed(), b = new THREE.BoxGeometry(.6, 2, .6).toNonIndexed(); for (const k of ['position', 'normal']) plus.setAttribute(k, new THREE.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], 3)); }
  const sign = (n, geo, c, pos) => { const m = swarm({ n, geo, size: .12, material: glow(c), init: p => { pos(p); p.x0 = p.x; p.y0 = p.y; p.s = 0; }, step: (p, dt, t) => { p.x = p.x0 + .06 * Math.sin(t * 2 + p.i); p.y = p.y0 + .06 * Math.cos(t * 1.7 + p.i); p.s += ((p.i / n < charge ? 1 : 0) - p.s) * dt * 4; } }); g.add(m); return m; };
  const signs = [sign(22, plus, '#ff5a3c', p => { p.x = rnd(-1.3, 1.3); p.y = rnd(6.1, 7.4); p.z = rnd(.7, 1.1); }), sign(34, new THREE.BoxGeometry(2, .6, .6), '#2f6fe0', p => { p.x = rnd(-2.8, 2.8); p.y = rnd(4.1, 4.9); p.z = rnd(.8, 1.2); }), sign(20, plus, '#ff5a3c', p => { p.x = rnd(-2.6, 2.6); p.z = rnd(.9, 1.7); p.y = h(p.x, p.z) + .3; })];
  const ice = swarm({ n: 70, size: .07, geo: new THREE.OctahedronGeometry(1), material: glow('#ffffff'), init: p => { p.x = rnd(-2, 2); p.z = rnd(.5, 1.1); p.u = rnd(1); p.v = p.i % 3 ? .35 : -.25; }, step: (p, dt) => { p.u = (p.u + dt * p.v + 1) % 1; p.y = lerp(4.2, 7.2, p.u); p.s = (p.v > 0 ? .8 : 1.7) * Math.sin(p.u * 3.14); p.r += dt * 4; } }); g.add(ice);
  const boltMat = glow('#fff6b0', { transparent: true }), bolts = group(); g.add(bolts);
  const jag = (a, b, r, n, fork) => { let p = a; for (let i = 1; i <= n; i++) { const k = i / n, q = i === n ? b : [lerp(a[0], b[0], k) + (Math.random() - .5) * .75, lerp(a[1], b[1], k), lerp(a[2], b[2], k) + (Math.random() - .5) * .35]; bolts.add(beam(p, q, r, boltMat)); if (fork && i > 1 && i < n - 1 && Math.random() > .35) jag(q, [q[0] + (Math.random() - .5) * 2.6, q[1] - 1, q[2]], r * .5, 3, false); p = q; } };
  const strike = s => { bolts.children.forEach(b => b.geometry.dispose()); bolts.clear(); jag([rnd(-1, 1), 4.4, .3], [0, 3.05, .2], .055, 5, true); flash = 1; since = 0; heard = false; tone(1800, 200, .12, .06, 'sawtooth'); };
  const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 6, 60), glow('#ffffff', { transparent: true })); m.rotation.x = Math.PI / 2; m.position.set(0, 2.6, .2); g.add(m); return m; });
  return {
    g, home: [3, 4, 13], dimColor: '#59688c',
    range: { label: 'بار الکتریکی ابر', min: 0, max: 100, fmt: v => fa(v) + '٪', low: 'کم', high: 'آمادهٔ جرقه' },
    action: { label: 'آذرخش بزن!', run: strike },
    readout: s => s.step === 3 && since < 6.05 ? ['از نور تا صدا', fa(Math.floor(since)) + ' ثانیه'] : s.step === 3 && since < 12 ? ['فاصلهٔ آذرخش', 'حدود ۲ کیلومتر'] : null,
    steps: [
      { t: 'دعوای یخ‌ها در ابر', d: 'ابرِ توفانی چند کیلومتر بلندی دارد. باد، بلورهای ریز یخ را بالا می‌برد و دانه‌های سنگین‌تر پایین می‌افتند. این‌ها مدام به هم می‌خورند.', val: 15, cam: [2,5,14.5], look: [0,4,0], labels: [[-2, 6.4, .8, 'بلورهای یخ']] },
      { t: 'ابر باتری می‌شود', d: 'هر برخورد کمی بار الکتریکی جابه‌جا می‌کند. بالای ابر معمولاً مثبت و پایینش منفی می‌شود. زمینِ زیر ابر هم بار مثبت جمع می‌کند. لغزنده را ببر و بارها را بشمار.', val: 75, cam: [1,4,15.5], look: [0,3.7,0], labels: [[1.6, 7.3, 1, 'بار مثبت'], [-3, 4.6, 1, 'بار منفی'], [2.9, .8, 1.6, 'بار مثبت روی زمین']] },
      { t: 'جرقهٔ غول‌آسا', d: 'وقتی بار خیلی زیاد شد، الکتریسیته راهی به زمین باز می‌کند: آذرخش! هوای مسیرش تا حدود ۳۰هزار درجه داغ می‌شود؛ حدود پنج برابر سطح خورشید.', val: 100, cam: [3,3,13.5], look: [0,3.5,0], labels: [[1.1, 4, .2, 'آذرخش']] },
      { t: 'بشمار: یک، دو، سه', d: 'هوای داغ ناگهان باز می‌شود و «تندر» می‌سازد. نور فوری می‌رسد ولی صدا هر سه ثانیه یک کیلومتر می‌رود. آذرخش بزن و بشمار تا صدا برسد؛ عدد را بر سه تقسیم کن.', val: 60, once: 1, cam: [4,5,15.5], look: [0,3.4,0], labels: [] },
      { t: 'کجا امن است؟', d: 'با شنیدن تندر برو داخل ساختمان یا ماشینِ دربسته. زیر درختِ تنها، کنار آب و در زمین باز نمان. میلهٔ برق‌گیر هم الکتریسیته را بی‌خطر به زمین می‌برد.', val: 45, cam: [2.2, 2.6, 8.5], look: [.2, 1.1, .6], labels: [[0, 3.1, .2, 'برق‌گیر'], [-.6, .95, 2.6, 'ماشین دربسته: امن'], [1.7, 1.7, -.6, 'زیر درخت تنها: خطر']] },
    ],
    quiz: { q: 'چرا نور آذرخش را زودتر از صدای تندر می‌فهمیم؟', a: ['چون نور خیلی تندتر از صداست', 'چون چشم از گوش بزرگ‌تر است', 'چون تندر دیرتر ساخته می‌شود'], why: 'نور تقریباً فوری می‌رسد، ولی صدا برای هر کیلومتر حدود سه ثانیه وقت می‌خواهد.' },
    update(dt, t, s) {
      charge += (s.val / 100 - charge) * dt * 2; since += dt; flash = Math.max(0, flash - dt * 1.3);
      if (s.steps[s.step].once && s.time > 1.8 && this.done !== 1) { this.done = 1; strike(s); } if (s.step !== 3) this.done = 0;
      if (s.val > 88 && s.step !== 3) { wait -= dt; if (wait < 0) { wait = 2.4; strike(s); } }
      const delay = s.step === 3 ? 6 : .5; if (!heard && since > delay && since < 8) { heard = true; rumble(2.8, .5, 160); }
      const blink = flash > .75 || (flash > .4 && flash < .58) ? 1 : flash * .4; boltMat.opacity = clamp(flash * 1.6); bolts.visible = flash > .02;
      s.dim = .62 * smooth(.05, .6, charge) * (1 - blink); cm.emissive.set('#fff3b0'); cm.emissiveIntensity = blink * .6;
      rings.forEach((r, i) => { const u = since / (s.step === 3 ? 6 : 1.4) - i * .1; r.visible = s.step === 3 && u > 0 && u < 1; r.scale.setScalar(.2 + u * 6); r.material.opacity = .8 * (1 - u); });
      signs.forEach(m => { m.tick(dt, t); m.visible = s.step < 4; }); ice.tick(dt, t);
    },
  };
}
