import { THREE, terrain, swarm, flow, forest, ball, cyl, glow, mat, group, mesh, box, noise, smooth, lerp, clamp, rnd, reseed, rumble, fa, lawn } from '../kit.js';

export default function geyser() {
  reseed(29);
  const g = group(), PX = -2.6, PZ = 1.9;
  const h = (x, z) => { const r = Math.hypot(x, z), p = Math.hypot(x - PX, z - PZ); return .2 + .75 * Math.exp(-(r * r) / .5) - .3 * Math.exp(-(r * r) / .03) + .07 * noise(x, z) * smooth(1.2, 2, p) - .34 * smooth(1.5, .6, p) + 1.6 * smooth(-2, -4, z) * (1 + .5 * noise(x * .7, 2)); };
  const color = (x, z, y) => { const p = Math.hypot(x - PX, z - PZ) + .09 * noise(x * 5, z * 5), r = Math.hypot(x, z); if (p < .75) return '#1c7fc9'; if (p < .95) return '#27b3c4'; if (p < 1.1) return '#74c95a'; if (p < 1.3) return '#ffd23e'; if (p < 1.55) return '#f58a2a'; if (p < 1.75) return '#c85a30'; if (r < 1.1) return '#f4e6cf'; return y > 1 ? '#5a9a4c' : noise(x * 1.5, z * 1.5) > .1 ? '#a9c465' : '#dccb95'; };
  const o = { h, color, base: -3.6, layers: [['#d8b98a', 1], ['#a9764a', .9], ['#8a6158', .68], ['#6a4450', .42]], wiggle: .1 };
  g.add(terrain({ ...o, z0: -4, z1: 0, nx: 60, nz: 26 }), terrain({ ...o, x1: 0, z0: 0, z1: 4, nx: 44, nz: 36 }), lawn(h, { z0: -3.9, z1: 3.9, n: 260, color: '#8fae55', size: .6, ok: (x, z, y) => (z < 0 || x < -.1) && Math.hypot(x - PX, z - PZ) > 1.95 && Math.hypot(x, z) > 1.3 && (y > 1 || noise(x * 1.5, z * 1.5) > .1) }));
  const hot = mat('#ff6a1f', { emissive: '#ff4a10', emissiveIntensity: .9 }), magma = ball(1, hot, 1.1, -3.45, 1.1, 3); magma.scale.set(3, .62, 3); g.add(magma);
  const clip = ball(1, hot, 0, -3.35, 0, 3); clip.scale.set(2.2, .5, 2.2); g.add(clip); magma.visible = false;
  const wm = mat('#2f9fe0', { emissive: '#ff5a2a', emissiveIntensity: 0, roughness: .35 });
  const cave = ball(.85, wm, 0, -1.95, 0, 3); cave.scale.set(1.15, .72, 1.15);
  const neck = loftPipe([[0, -1.6], [.14, -1.1], [-.02, -.7], [.03, -.2], [0, .6]], [.3, .2, .1, .13, .16], wm); g.add(cave, neck);
  function loftPipe(pts, rs, m) { const q = group(); for (let i = 0; i < pts.length - 1; i++) { const a = new THREE.Vector3(pts[i][0] + .04, pts[i][1], .04), b = new THREE.Vector3(pts[i + 1][0] + .04, pts[i + 1][1], .04), c = cyl(rs[i + 1], rs[i], a.distanceTo(b) + .05, m, 0, 0, 0, 12); c.position.copy(a).add(b).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); q.add(c); } return q; }
  const inA = flow([[4.6, .1, .06], [3.4, -.9, .06], [2.2, -1.6, .06], [.8, -1.9, .06]], { n: 12, color: '#2f9fe0', size: .1, speed: .13 }), inB = flow([[.06, .1, 3.8], [.06, -.9, 2.9], [.06, -1.6, 2], [.06, -1.9, .8]], { n: 12, color: '#2f9fe0', size: .1, speed: .13 });
  const heat = [[-.2, .9], [.9, .2], [.5, .5]].map(([x, z]) => flow([[x, -3, z], [x * .9, -2.5, z * .9]], { n: 3, color: '#ffd23e', size: .13, speed: .5 })); g.add(inA, inB, ...heat);
  let T = 40, power = 0, val = 50, on = false;
  const bub = swarm({ n: 60, size: .06, material: glow('#e8f8ff'), init: p => { p.u = rnd(1); p.a = rnd(1.57); p.r = rnd(.45, .86); p.k = rnd(.6, 1.5); }, step: (p, dt) => { p.u = (p.u + dt * (.3 + T / 160)) % 1; const k = 1 - smooth(.45, .75, p.u), ra = 1.02 * p.r * k; p.x = Math.cos(p.a) * ra * 1.1 + .1 * (1 - k); p.z = Math.sin(p.a) * ra * 1.1 + .1 * (1 - k); p.y = p.u < .55 ? -2.25 + p.u * 1.3 : lerp(-1.5, .5, (p.u - .55) / .45); if (p.u < .55) { const e = Math.sqrt(Math.max(0, 1 - ((p.y + 1.95) / .61) ** 2)); p.x = Math.cos(p.a) * .99 * e; p.z = Math.sin(p.a) * .99 * e; } else { p.x = .14; p.z = .15; } p.s = T > 65 ? p.k * smooth(65, 95, T) : 0; } });
  const jet = swarm({ n: 260, size: .1, material: mat('#ffffff', { roughness: 1, emissive: '#bfe6ff', emissiveIntensity: .18 }), init: p => { p.s = 0; p.life = 0; p.y = -9; }, step: (p, dt) => { p.life -= dt; if (p.life <= 0) { p.s = 0; p.y = -9; if (Math.random() > power * .14) return; const a = Math.random() * 6.28, q = Math.random(); p.x = p.z = 0; p.y = .85; p.vx = Math.cos(a) * q * .55; p.vz = Math.sin(a) * q * .55; p.vy = (4.5 + Math.random() * 3.2) * (.6 + .4 * power); p.k = .6 + Math.random(); p.life = 2.2; p.c = Math.random() > .4 ? '#ffffff' : '#9fdcff'; } p.vy -= 6.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s = p.k * (1 + (2.2 - p.life) * .6); if (p.vy < 0 && p.y < h(p.x, p.z)) p.life = 0; } });
  const steam = swarm({ n: 60, size: .3, material: mat('#ffffff', { transparent: true, opacity: .55, roughness: 1, depthWrite: false }), init: p => { p.u = rnd(1); p.k = rnd(.5, 1.2); p.q = p.i % 3; p.a = rnd(6.28); }, step: (p, dt, t) => { p.u += dt * .2; if (p.u > 1) { p.u = 0; p.on = p.q ? .55 : .3 + power; } const c = p.q ? [PX, PZ, .7] : [0, 0, .15]; p.x = c[0] + Math.cos(p.a) * c[2] + p.u * p.u * .6; p.z = c[1] + Math.sin(p.a) * c[2]; p.y = (p.q ? .1 : .9) + p.u * (p.q ? 1.5 : 2 + power * 2.4); p.s = (p.on ?? 0) * p.k * Math.sin(p.u * 3.14) * (.6 + p.u); } });
  g.add(bub, jet, steam);
  const list = []; for (let i = 0; i < 60; i++) { const x = rnd(-4.8, 4.8), z = rnd(-3.9, -1.7); list.push([x, h(x, z), z, rnd(.6, 1.1)]); } g.add(forest(list));
  return {
    g, home: [6, 4, 9.5],
    range: { label: 'گرمای زیر زمین', min: 0, max: 100, fmt: v => fa(v) + '٪', low: 'خنک', high: 'خیلی داغ' },
    readout: () => ['آبِ درون مخزن', power > .3 ? 'فوران!' : fa(T) + ' درجه'],
    steps: [
      { t: 'سه چیز لازم است', d: 'برای چشمهٔ آب گرم این‌ها را می‌خواهیم: آب، گرما و راهی به بیرون. آب باران از شکاف سنگ‌ها پایین می‌رود و به جایی می‌رسد که سنگ‌ها داغ‌اند.', val: 25, cam: [6.5, 1.5, 7.5], look: [.2, -1.2, 0], labels: [[2.9, -.9, .3, 'آب فرو می‌رود'], [.9, -2.95, 1.3, 'سنگ داغ و ماگما'], [.7, -1.7, .9, 'مخزن آب']] },
      { t: 'چشمهٔ آب گرم', d: 'اگر راه بیرون باز باشد، آبِ گرم آرام بالا می‌آید و استخری گرم می‌سازد. رنگ‌های زرد و نارنجی دور آن کار میکروب‌هایی است که گرما را دوست دارند!', val: 40, cam: [-4.5, 6, 7.5], look: [-2.2, 0, 1.5], labels: [[PX, .5, PZ, 'چشمهٔ آب گرم'], [PX - 1.2, .3, PZ + .8, 'میکروب‌های رنگی']] },
      { t: 'گلوگاه تنگ', d: 'آب‌فشان یک فرق دارد: لوله‌اش جایی تنگ می‌شود. وزنِ آبِ بالایی روی آبِ پایینی فشار می‌آورد، برای همین آبِ پایین داغ‌تر از ۱۰۰ درجه می‌شود ولی هنوز نمی‌جوشد.', val: 62, cam: [4, .6, 5.4], look: [.1, -.9, 0], labels: [[.35, -.7, .3, 'گلوگاه'], [.7, -2, .9, 'حباب‌ها جمع می‌شوند']] },
      { t: 'فوران آب‌فشان', d: 'کمی آب بیرون می‌ریزد و فشار ناگهان کم می‌شود. آبِ خیلی داغ در یک لحظه بخار می‌شود و همه‌چیز را به آسمان پرتاب می‌کند! گرما را زیاد کن تا زودتر فوران کند.', val: 95, cam: [7, 3.6, 10], look: [-.2, 1.7, 0], labels: [[.5, 3.7, 0, 'آب و بخار داغ']] },
      { t: 'و دوباره از اول', d: 'مخزن خالی می‌شود، آب تازه می‌رسد و همه‌چیز از نو شروع می‌شود. آب‌فشان «اُلد فِیث‌فول» در آمریکا تقریباً هر ساعت و نیم یک بار فوران می‌کند. به چشمه‌های داغ نزدیک نشو؛ آبشان می‌سوزاند.', val: 70, cam: [6, 4.4, 9.5], look: [-.3, .4, 0], labels: [[2.9, -.9, .3, 'آب تازه']] },
    ],
    quiz: { q: 'چه چیزی آبِ زیر زمین را داغ می‌کند؟', a: ['سنگ‌های داغِ نزدیک ماگما', 'نور ماه', 'باد'], why: 'هرچه پایین‌تر برویم زمین گرم‌تر است و نزدیک ماگما خیلی داغ.' },
    update(dt, t, s) {
      val = s.val; if (!on) { T += (val / 100) * 15 * dt - (T > 30 + val * .95 ? 9 * dt : 0); T = clamp(T, 20, 121); if (T > 119) { on = true; this.e = 0; rumble(4, .3, 900); } }
      else { this.e += dt; T = lerp(119, 62, clamp(this.e / 4.5)); if (this.e > 4.5) on = false; }
      power += ((on ? 1 : 0) - power) * dt * 4; wm.emissiveIntensity = .55 * smooth(50, 120, T); cave.scale.setScalar(1).set(1.15, .72, 1.15).multiplyScalar(1 + .012 * Math.sin(t * 9) * smooth(80, 120, T));
      inA.tick(dt, 1); inB.tick(dt, 1); heat.forEach(f => f.tick(dt, .25 + val / 130)); bub.tick(dt, t); jet.tick(dt, t); steam.tick(dt, t);
    },
  };
}
