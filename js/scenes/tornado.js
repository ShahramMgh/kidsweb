import { THREE, terrain, swarm, flow, house, box, group, mat, noise, smooth, lerp, clamp, rnd, reseed, fa, rumble, forest, lawn } from '../kit.js';

export default function tornado() {
  reseed(41);
  const g = group();
  const h = (x, z) => .1 + .06 * noise(x, z);
  const field = (x, z) => { const i = Math.floor((x + 5) / 2.5), j = Math.floor((z + 3.5) / 2.35); return (i * 3 + j * 5) % 4; };
  g.add(terrain({ h, base: -1, color: (x, z) => Math.abs(z - 1.25) < .16 ? '#d8bd8a' : [Math.floor(x * 5) % 2 ? '#e8c14c' : '#dcb03e', '#86b94c', Math.floor(z * 5) % 2 ? '#77ad46' : '#8cc054', '#b98a55'][field(x, z)], nx: 60, nz: 42, layers: [['#7b5236', 1], ['#a9764a', .7], ['#6d5a68', .35]] }), lawn(h, { n: 380, color: '#7fb449', size: .6, ok: (x, z) => field(x, z) === 1 && Math.abs(z - 1.25) > .22 }));
  const barn = house(3, .12, 2.2, 1.35, '#c93f32', '#6d7480'), home = house(-3.4, .12, 2.3, 1.1); g.add(barn, home);
  const tr = []; for (let i = 0; i < 16; i++) tr.push([rnd(-4.7, 4.7), .1, rnd(-3.3, -2.5), rnd(.6, 1)]); g.add(forest(tr, '#4d9a4a', 'round'));
  const cc = new THREE.Color(), cd = new THREE.Color('#59627a');
  let touch = 0, val = 0, spin = 0, reach = 0, cx = 0, cz = 0, dark = 0;
  const R = y => .16 + .035 * y + .1 * Math.pow(Math.max(0, y) / 4.4, 5) * 11;
  const deck = swarm({ n: 170, size: .62, shadow: true, material: mat('#6d7688', { roughness: 1 }), init: p => { p.a = rnd(6.28); p.q = Math.sqrt(rnd(1)) * 3.5; p.y0 = rnd(4.8, 5.8) - (p.q < 1 ? .15 : 0); p.k = rnd(.7, 1.35); p.b = rnd(.8, 1.1); }, step: (p, dt) => { p.a += dt * (.05 + spin * .9 / (.6 + p.q)); p.x = Math.cos(p.a) * p.q * 1.25; p.z = Math.sin(p.a) * p.q * .85 - .3; p.y = p.y0; p.s = p.k * lerp(.45, 1, smooth(0, 25, val)); p.c = '#' + cc.set('#dfe7f0').lerp(cd, dark).multiplyScalar(p.b).getHexString(); } });
  const funnel = swarm({ n: 1100, size: .15, material: mat('#8d8790', { roughness: 1 }), init: p => { p.u = rnd(1); p.a = rnd(6.28); p.k = rnd(.5, 1.25); p.c = ['#8f8b96', '#a7a2ab', '#777380', '#b9a48e'][p.i % 4]; p.s = 0; }, step: (p, dt, t) => { p.u = (p.u + dt * .16) % 1; const y = p.u * 4.9, low = 4.9 * (1 - reach), sway = .35 * Math.sin(y * .8 + t * 1.3) * (1 - y / 5); p.a += dt * (3 + 9 * spin) / (.5 + R(y)); const r = R(y) * (.85 + .2 * p.k); p.x = cx * (1 - y / 6.5) + sway + Math.cos(p.a) * r; p.z = cz * (1 - y / 6.5) + Math.sin(p.a) * r; p.y = y + .1; p.s = y > low ? p.k * (.5 + y * .13) * smooth(low, low + .4, y) : 0; } });
  const debris = swarm({ n: 90, geo: new THREE.BoxGeometry(1.6, .5, 1), size: .08, material: mat('#a86d3c'), init: p => { p.a = rnd(6.28); p.q = rnd(.35, 1.3); p.v = rnd(.3, 1); p.u = rnd(1); p.c = ['#a86d3c', '#7ba048', '#d9b26a', '#c93f32'][p.i % 4]; }, step: (p, dt) => { p.u = (p.u + dt * .2 * p.v) % 1; p.a += dt * 6 / (.4 + p.q); p.x = cx + Math.cos(p.a) * p.q; p.z = cz + Math.sin(p.a) * p.q; p.y = .15 + p.u * 1.7 * p.v; p.r += dt * 8; p.s = touch * (1 - p.u * .6); } });
  const dust = swarm({ n: 90, size: .26, material: mat('#c4a077', { roughness: 1, transparent: true, opacity: .8 }), init: p => { p.a = rnd(6.28); p.q = rnd(.2, 1.1); p.k = rnd(.5, 1.2); }, step: (p, dt, t) => { p.a += dt * 4; p.x = cx + Math.cos(p.a) * p.q; p.z = cz + Math.sin(p.a) * p.q; p.y = .15 + .25 * p.k * (1 + Math.sin(t * 3 + p.i)); p.s = touch * p.k; } });
  g.add(deck, funnel, debris, dust);
  const warm = [-1, .6].map(z => flow([[4.7, .5, z + 1], [2.8, .7, z + .7], [1.1, 1.6, z + .3], [.5, 3.9, z]], { n: 12, color: '#ff5a2e', size: .14, speed: .2 })), cold = [-1, .8].map(z => flow([[-4.7, 4.1, z], [-3, 3.5, z + .1], [-1.8, 1.6, z + .4], [-.7, .6, z + .8]], { n: 12, color: '#2f7fd6', size: .14, speed: .2 }));
  const roll = group(), loops = []; for (const y of [-1.2, -.4, .4, 1.2]) { const pts = []; for (let i = 0; i < 10; i++) pts.push([Math.cos(i / 10 * 6.283) * .62, y, Math.sin(i / 10 * 6.283) * .62]); const f = flow(pts, { n: 5, color: '#ffffff', size: .1, speed: .4, closed: true }); loops.push(f); roll.add(f); }
  roll.position.set(0, 1.8, .3); g.add(...warm, ...cold, roll); let was = false;
  return {
    g, home: [4.5, 3, 11],
    range: { label: 'نیروی چرخش', min: 0, max: 100, fmt: v => fa(v) + '٪', low: 'نسیم', high: 'گردباد' },
    readout: s => ['باد', s.val < 60 ? 'هنوز گردباد نیست' : 'حدود ' + fa(Math.round(lerp(105, 320, (s.val - 60) / 40) / 10) * 10) + ' کیلومتر در ساعت'],
    steps: [
      { t: 'دیدار گرم و سرد', d: 'هوای گرم و مرطوب سبک است و بالا می‌رود. گاهی هوای سرد زیر آن سُر می‌خورد و بالاتر هُلش می‌دهد. این‌طور ابرهای توفانی غول‌پیکر ساخته می‌شوند، ولی بیشترشان گردباد نمی‌سازند.', val: 8, cam: [1.5, 3.4, 12], look: [0, 2.5, 0], labels: [[3.3, 1.4, 1, 'هوای گرم'], [-3.3, 4.2, 0, 'هوای سرد']] },
      { t: 'یک لولهٔ خوابیدهٔ هوا', d: 'اگر باد در بالا تندتر از باد پایین باشد، هوا مثل مدادی که بین دو کف دست می‌چرخانی، به‌صورت خوابیده می‌چرخد.', val: 24, cam: [3, 2.4, 11], look: [0, 2.5, 0], labels: [[0, 2.95, .4, 'هوای در حال چرخش']] },
      { t: 'لوله می‌ایستد', d: 'هوای گرمی که بالا می‌رود، لولهٔ چرخان را هل می‌دهد و راست می‌کند. حالا کلِ ابر آرام می‌چرخد. به چنین توفانی «ابَرسلول» می‌گویند.', val: 48, cam: [4, 2.4, 10], look: [0, 2.6, 0], labels: [[.9, 2.4, .5, 'چرخشِ ایستاده']] },
      { t: 'قیف به زمین می‌رسد', d: 'چرخش باریک‌تر و تندتر می‌شود، مثل اسکیت‌بازی که دست‌هایش را جمع می‌کند. وقتی قیف به زمین برسد، نامش «گردباد» است. لغزنده را تا آخر ببر!', val: 88, cam: [5, 2, 10.5], look: [0, 2.4, 0], labels: [[1, 1, .6, 'گرد و خاک و خُرده‌ریز']] },
      { t: 'کجا امن است؟', d: 'امن‌ترین جا زیرزمین است. اگر نبود، پایین‌ترین طبقه و اتاقی بی‌پنجره در وسط خانه. بیشتر گردبادها کمتر از ده دقیقه روی زمین می‌مانند.', val: 30, cam: [-1.5, 2.4, 10], look: [-2, 1.9, 1], labels: [[-3.4, 1.35, 2.3, 'پایین‌ترین طبقه، دور از پنجره']] },
    ],
    quiz: { q: 'گردباد معمولاً از چه ابری پایین می‌آید؟', a: ['ابر توفانیِ بزرگ و چرخان', 'ابر پَرمانند و نازک', 'مه صبحگاهی'], why: 'ابرسلول‌ها قوی‌ترین گردبادها را می‌سازند.' },
    update(dt, t, s) {
      val = s.val; spin += (val / 100 - spin) * dt * 1.5; dark += (smooth(5, 45, val) - dark) * dt * 1.5; reach += (smooth(48, 76, val) - reach) * dt * 1.1; touch += ((reach > .93 ? 1 : 0) - touch) * dt * 2;
      if (touch > .4 && !was) { was = true; rumble(5, .35, 260); } if (touch < .1) was = false;
      cx = Math.sin(t * .23) * 1.9 * touch; cz = Math.sin(t * .37) * .9 * touch - .3;
      warm.forEach(f => f.tick(dt, s.step === 0 || s.step === 2 ? 1 : 0)); cold.forEach(f => f.tick(dt, s.step === 0 ? 1 : 0));
      const on = val > 14 && val < 68 && s.step !== 4 ? 1 : 0; loops.forEach(f => f.tick(dt * (.6 + spin * 2), on)); roll.rotation.z = lerp(Math.PI / 2, 0, smooth(28, 46, val));
      deck.tick(dt, t); funnel.tick(dt, t); debris.tick(dt, t); dust.tick(dt, t);
    },
  };
}
