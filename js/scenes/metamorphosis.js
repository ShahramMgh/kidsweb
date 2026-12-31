import { THREE, group, ball, cyl, mesh, loft, mat, glow, forest, terrain, swarm, noise, smooth, lerp, clamp, rnd, reseed, tone, fa, Beast, scatter, lawn } from '../kit.js';

export const needs = ['butterfly', 'caterpillar', 'flower'];

export default function metamorphosis() {
  reseed(97);
  const g = group(), BY = 2.5;
  let hx = 0, hy = 2.8, eat = 0, boost = 0;
  g.add(terrain({ x0: -4.4, x1: 4.4, z0: -2.6, z1: 2.6, base: -1.6, nx: 36, nz: 22, h: (x, z) => -.55 + .1 * noise(x, z), color: (x, z) => noise(x * 1.6, z * 1.6) > 0 ? '#84bf52' : '#72b048', layers: [['#7b5236', 1], ['#a9764a', .6]] }));
  g.add(lawn((x, z) => -.55 + .1 * noise(x, z), { x0: -4.3, x1: 4.3, z0: -2.5, z1: 2.5, n: 420, color: '#78b64a', size: .9 }));
  { const at = [], y = (x, z) => -.55 + .1 * noise(x, z); for (let i = 0; i < 46; i++) { const x = rnd(-4.1, 4.1), z = rnd(-2.4, 2.4); at.push([x, y(x, z), z, rnd(.7, 1.35)]); } g.add(scatter('flower', at, {}, { vary: ['petal'], colors: ['#ff8fb4', '#ffd84a', '#ffffff', '#b48cf0', '#ff9a5a'], tilt: .3 })); }
  // شاخه
  const branch = loft([[-4.4, 2.1, .2], [-2.6, 2.4, .16], [0, BY, .13], [2.2, 2.75, .1], [4, 2.7, .04]], '#8a5a38', '#7a4a2c'); g.add(branch); const trunk = cyl(.3, .55, 9.6, '#7a4a2c', -4.2, 4, -.1, 14); g.add(trunk);
  const lg = new THREE.PlaneGeometry(1.6, 1, 28, 14); { const p = lg.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const u = clamp(p.getX(i) / 1.6 + .5, 0, 1), v = p.getY(i) * 2, w = .52 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, .8))), .85) * (1 + .03 * Math.sin(u * 60)), rib = Math.max(0, 1 - Math.abs(v) * 9), vein = Math.max(0, 1 - Math.abs(((u * 7 - Math.abs(v) * 1.2) % 1 + 1) % 1 - .5) * 9); p.setXYZ(i, u * 1.6, v * w, .2 * Math.sin(u * 2.6) - .3 * v * v * w - .025 * rib + .012 * vein); const k = .82 + .3 * Math.max(rib, vein * .45) - .1 * u; col.push(k, k, k * .9); } lg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); lg.computeVertexNormals(); }
  const leaf = (x, y, z, ry, s, c = '#5fb84f') => { const m = mesh(lg, mat(c, { side: THREE.DoubleSide, vertexColors: true, roughness: .45, emissive: '#1d4a18', emissiveIntensity: .5 }), 0, 0, 0), p = group(m); m.rotation.x = -.95; p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); g.add(p); return p; };
  const food = [leaf(-.3, 2.62, .05, -.15, 1.25), leaf(1, 2.7, .05, .5, .95, '#4fa84a'), leaf(-1.2, 2.5, .05, -.7, .95, '#4fa84a')]; leaf(2.4, 2.75, 0, .3, .9); leaf(3.2, 2.75, 0, -.5, .8, '#4fa84a'); leaf(-2.6, 2.45, 0, -.9, .9); leaf(-3.2, 2.35, 0, .8, .8, '#4fa84a');
  const egg = ball(.1, '#fff8dc', .75, 2.88, .1, 2); egg.scale.y = 1.35; g.add(egg);
  // کرم راه‌راه
  const N = 12, cat = new Beast('caterpillar'), seg = Array.from({ length: N }, (_, i) => cat.b['c' + i]); g.add(cat);
  // شفیره
  const pm = mat('#8fd68a', { transparent: true }), pupa = loft([[0, 0, .03], [0, -.12, .1], [0, -.35, .27], [0, -.7, .3], [0, -1, .2], [0, -1.22, .04]], '#ffffff'); pupa.material = pm; const hang = group(pupa, cyl(.03, .03, .16, '#3a2a30', 0, .05, 0, 6)); for (let i = 0; i < 9; i++) hang.add(ball(.022, glow('#ffd23e'), Math.cos(i * .7) * .275, -.32, Math.sin(i * .7) * .275, 1)); hang.position.set(.4, BY - .1, .12); g.add(hang);
  // پروانه
  const fly = new Beast('butterfly'); g.add(fly);
  const crumbs = swarm({ n: 24, size: .035, material: glow('#5fb84f'), init: p => { p.u = rnd(1); }, step: (p, dt) => { p.u = (p.u + dt * .7) % 1; p.x = hx + .1 * Math.sin(p.i * 7); p.y = hy - p.u * 1.2; p.z = .1 + .1 * Math.cos(p.i * 3); p.s = eat * (1 - p.u); } });
  g.add(crumbs);
  return {
    g, home: [2.5, 2.6, 8.5],
    range: { label: 'روزهای زندگی', min: 0, max: 32, step: .1, fmt: v => 'روز ' + fa(Math.floor(v)), low: 'تخم', high: 'پروانه' },
    action: { label: 'بال بزن!', only: 4, run: () => { boost = 1; tone(600, 1100, .3, .08); } },
    readout: s => ['الان', s.val < 4 ? 'تخم' : s.val < 18 ? 'کرم' : s.val < 28.5 ? 'شفیره' : 'پروانه'],
    steps: [
      { t: 'یک تخمِ خیلی کوچک', d: 'پروانهٔ شهریار تخمش را روی برگ می‌گذارد؛ تخمی به کوچکی سرِ سوزن. حدود چهار روز بعد، کرمی کوچک پوست آن را سوراخ می‌کند و بیرون می‌آید.', val: 1, cam: [1.4, 3.8, 4.4], look: [.6, 2.75, 0], labels: [[.75, 3.05, .1, 'تخم']] },
      { t: 'خیلی گرسنه', d: 'کارِ کرم فقط خوردن است! در حدود دو هفته تقریباً دوهزار برابر سنگین‌تر می‌شود. پوستش کش نمی‌آید، پس چند بار پوست می‌اندازد.', val: 13, cam: [1.6, 3.7, 6], look: [.3, 2.6, 0], labels: [[.3, 3.3, .1, 'کرمِ راه‌راه']] },
      { t: 'آویزان و پنهان', d: 'کرم سر و ته آویزان می‌شود و پوست آخرش را می‌اندازد. حالا «شفیره» است. از بیرون آرام به نظر می‌رسد، ولی درونش غوغاست.', val: 21, cam: [1.8, 2.3, 5], look: [.4, 1.9, 0], labels: [[.4, 2.75, .1, 'شفیره']] },
      { t: 'ساختن دوباره', d: 'بیشترِ بدن کرم درون شفیره نرم می‌شود و از نو ساخته می‌شود: بال، پاهای بلند و خرطومی برای نوشیدن شهد. روزهای آخر، پوسته شفاف می‌شود و بال‌های نارنجی پیداست.', val: 27.6, cam: [1.2, 1.9, 4], look: [.4, 1.85, 0], labels: [[.75, 1.75, .3, 'بال‌ها پیداست!']] },
      { t: 'پرواز!', d: 'پروانه با بال‌های چروک بیرون می‌آید، مایعی در آن‌ها پمپ می‌کند و صبر می‌کند تا خشک شوند. بعد پر می‌کشد تا شهد بنوشد و روزی تخم بگذارد.', val: 32, cam: [2, 2.4, 8.8], look: [0, 1.6, 0], labels: [] },
    ],
    quiz: { q: 'ترتیب درست زندگی پروانه کدام است؟', a: ['تخم، کرم، شفیره، پروانه', 'کرم، تخم، پروانه، شفیره', 'شفیره، پروانه، کرم، تخم'], why: 'به این تغییر بزرگ «دگردیسی کامل» می‌گویند.' },
    update(dt, t, s) {
      const v = s.val; egg.visible = v < 4.6; egg.scale.set(1 - .3 * smooth(4, 4.6, v), 1.35 * (1 - smooth(4, 4.6, v)), 1);
      const size = lerp(.16, 1, smooth(4, 15, v)), curl = smooth(16.5, 18.5, v), gone = smooth(18.5, 19.5, v); cat.visible = v > 4 && gone < .98; eat = v > 4.5 && v < 16 ? 1 : 0;
      const cx = .1 + .5 * Math.sin(t * .35) * (1 - curl); seg.forEach((q, i) => { const k = i - N / 2, hump = Math.max(0, Math.sin(t * 3.2 - i * .75)) * .11 * (1 - curl), x0 = cx + k * .19 * size, y0 = 2.72 + (.2 + hump) * size, x1 = .4 + .16 * Math.sin(i * .35), y1 = BY - .2 - i * .115; q.position.set(lerp(x0, x1, curl), lerp(y0, y1, curl), .12); q.scale.setScalar(size * Math.max(.001, 1 - gone)); if (i === N - 1) { hx = q.position.x; hy = q.position.y; } });
      seg.forEach((q, i) => { const a = seg[Math.max(0, i - 1)].position, b = seg[Math.min(N - 1, i + 1)].position; q.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); });
      food.forEach((f, i) => { const u = 1 - .72 * smooth(5 + i * 3, 10 + i * 3, v); f.scale.set(f.b ??= f.scale.x, f.b, f.b); f.children[0].scale.set(u, .4 + .6 * u, 1); });
      const p = smooth(18.3, 19.6, v), clear = smooth(25.5, 27.6, v), out = smooth(28, 28.8, v); hang.visible = p > .02; hang.scale.setScalar(Math.max(.01, p)); pm.color.set('#8fd68a').lerp(new THREE.Color('#ffd9a8'), clear); pm.opacity = (1 - .62 * clear) * (1 - smooth(30, 31, v)); hang.rotation.z = .05 * Math.sin(t * 1.5) * (1 + 2 * smooth(27.6, 28.4, v) * (1 - out));
      const free = smooth(30, 31.2, v), spread = smooth(28.4, 30, v), a = t * .55; boost = Math.max(0, boost - dt * .35); fly.visible = v > 26;
      fly.position.set(lerp(.4, Math.cos(a) * 2.1, free), lerp(lerp(1.8, 1.5, out), 1.05 + .3 * Math.sin(t * 1.3) + boost * .5, free), lerp(.12 + out * .3, .5 + Math.sin(a) * 1.2, free)); fly.rotation.set(0, lerp(0, -a - Math.PI / 2, free), lerp(lerp(-Math.PI / 2, Math.PI / 2, out), .25, free)); fly.scale.setScalar(lerp(.3, 1.4, spread));
      // بال‌ها اول تا شده و کوچک‌اند، بعد باز می‌شوند و پروانه پر می‌زند
      const beat = this.beat = (this.beat || 0) + dt * (7 + boost * 9 + 4 * Math.sin(t * .8)); if (free > .3) fly.flap(beat, .72 + .2 * boost, .38); else fly.flap(t * 1.4, .14 * spread, lerp(1.42, 1.12, spread));
      for (const k of ['wL', 'wR', 'hL', 'hR']) fly.b[k].scale.setScalar(lerp(.35, 1, spread));
      crumbs.tick(dt, t);
    },
  };
}
