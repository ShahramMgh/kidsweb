import { THREE, terrain, house, forest, flow, box, cone, cyl, child, group, mat, noise, smooth, lerp, clamp, rnd, reseed, fa, rumble } from '../kit.js';

export default function tsunami() {
  reseed(51);
  const g = group(), SH = -4.1; let up = 0, tt = 0, xs = 9, A = 0, surge = 0;
  const h = (x, z) => { const s = smooth(.8, -4.4, x); let y = lerp(-2.7, .14, Math.pow(s, .72)) + .05 * noise(x * 1.6, z * 1.6); y += 2.1 * smooth(-5.7, -7.2, x + .4 * noise(z, 2)); return y + up * .5 * Math.exp(-((x - 4.6) ** 2) / .5) * (x > 4.6 ? 1 : .25); };
  const land = terrain({ x0: -7.5, x1: 7, z0: -2.4, z1: 2.4, nx: 84, nz: 22, base: -3.9, h, color: (x, z, y) => y > .75 ? '#5da544' : y > .1 ? '#86c455' : y > -.4 ? '#f3d791' : '#cda86b', layers: [['#c79a5c', 1], ['#a06a4c', .72], ['#6d4a5a', .4]] });
  const depth = x => Math.max(.12, -h(x, 0)), amp = x => Math.min(3.2, Math.pow(2.7 / depth(x), .42)), wid = x => clamp(1.15 * Math.sqrt(depth(x) / 2.7), .42, 1.2);
  const eta = x => { const w = wid(xs), k = A * .34 * amp(Math.max(xs, SH)); return k * Math.exp(-(((x - xs) / w) ** 2)) - k * .55 * Math.exp(-(((x - xs + 1.9 * w) / (w * 1.2)) ** 2)) * smooth(-6, -2, xs) + surge * smooth(-1.2, -4, x); };
  const sea = terrain({ x0: -7.48, x1: 6.98, z0: -2.38, z1: 2.38, nx: 120, nz: 12, base: -3, vary: .1, h: (x, z) => eta(x) + .03 * Math.sin(x * 4 + tt * 2) + .025 * Math.sin(z * 4 + tt * 1.6), color: (x, z, y) => y > .5 ? '#e9f8ff' : y > .25 ? '#7fd0ee' : '#2f9fdc', layers: [['#1f86c4', 1]], material: { transparent: true, opacity: .8, roughness: .3 } });
  g.add(land, sea);
  for (const [x, z, c] of [[-5, -1.5, '#e4572e'], [-5.15, -.3, '#e4a12e'], [-4.95, .9, '#3f7fbf'], [-5.25, 1.9, '#8d5fb0']]) g.add(house(x, h(x, z), z, .8, '#fff3dc', c));
  g.add(forest([[-4.55, h(-4.55, -.9), -.9, .8], [-4.6, h(-4.6, .4), .4, .9], [-4.5, h(-4.5, 1.6), 1.6, .75]], '#3f9b57', 'palm'));
  const hill = []; for (let i = 0; i < 26; i++) { const x = rnd(-7.4, -6.2), z = rnd(-2.3, 2.3); if (!(z > .2 && x > -6.9)) hill.push([x, h(x, z), z, rnd(.45, .75)]); } g.add(forest(hill));
  const kids = [[-6.55, .7, '#f2b233'], [-6.75, 1.1, '#e4572e'], [-6.6, 1.5, '#2f8fc4']].map(([x, z, c]) => { const k = child(c, x, h(x, z), z, .55); g.add(k); return k; });
  const ship = group(box(.8, .2, .34, '#c93f32', 0, .1, 0), box(.3, .22, .24, '#ffffff', -.12, .3, 0), cyl(.05, .05, .2, '#2f3b52', -.12, .5, 0)); const bow = cone(.17, .3, '#c93f32', .54, .1, 0, 4); bow.rotation.z = -Math.PI / 2; ship.add(bow); ship.rotation.y = Math.PI; g.add(ship);
  const push = flow([[5.6, -3.4, 2.46], [5.2, -2.6, 2.46], [5, -1.6, 2.46]], { n: 5, color: '#ffe14a', size: .17, speed: .4 }), run = flow([[3.8, .85, 0], [1, .85, 0], [-1.5, .95, 0]], { n: 8, color: '#ffffff', size: .14, speed: .3 }); g.add(push, run);
  const fault = box(.05, 2, 4.82, mat('#ffe14a'), 5.15, -3.25, 0); fault.scale.y = .6; fault.rotation.z = -.35; g.add(fault);
  let step = -1, goal = 9, full = false, painted = -1;
  const start = to => { xs = 4.6; A = 0; goal = to; surge = 0; rumble(2.5, .45); up = 0; this_.go = true; };
  const this_ = { go: false }; const STOP = [9, 4.2, .9, -3.55, -9];
  return {
    g, home: [1.5, 4, 12],
    range: { label: 'جابه‌جایی کف دریا', min: 1, max: 10, fmt: v => fa(v) + ' متر', low: 'کم', high: 'زیاد' },
    action: { label: 'از اول بفرست', run: () => { start(-9); full = true; } },
    readout: s => { const d = depth(xs) / 2.7 * 4000; return this_.go && xs < 5 && xs > SH ? ['سرعت موج (تقریبی)', fa(Math.max(35, Math.round(Math.sqrt(9.8 * Math.max(10, d)) * 3.6 / 10) * 10)) + ' کیلومتر در ساعت'] : null; },
    steps: [
      { t: 'دریا آرام است', d: 'سونامی با موج‌های معمولی فرق دارد. موج معمولی را باد می‌سازد و فقط رویِ آب تکان می‌خورد. سونامی همهٔ آب را از کف تا سطح تکان می‌دهد.', val: 5, cam: [1, 3.4, 12], look: [0, -.4, 0], labels: [[4.2, -.9, 2.45, 'اقیانوس عمیق'], [-4.3, .6, 2.4, 'ساحل'], [5.2, -2.5, 2.5, 'گسل']] },
      { t: 'کف دریا می‌جهد', d: 'زلزله‌ای زیر دریا کف آن را ناگهان بالا می‌برد و ستون آبِ رویش را هل می‌دهد. زمین‌لغزه و آتش‌فشانِ زیر دریا هم می‌توانند سونامی بسازند.', val: 6, cam: [6, 1.6, 9.5], look: [4, -.9, 0], labels: [[4.9, -1.6, 2.6, 'کف دریا بالا می‌پرد']] },
      { t: 'تند ولی کوتاه', d: 'در آب عمیق، سونامی به تندی هواپیمای مسافربری می‌رود، ولی بلندی‌اش معمولاً کمتر از یک متر است. کشتی حتی متوجه رد شدنش نمی‌شود!', val: 6, cam: [2.5, 2.2, 8.5], look: [1, -.3, 0], labels: [[2, .95, .3, 'کشتی فقط کمی بالا می‌رود']] },
      { t: 'نزدیک ساحل قد می‌کشد', d: 'در آبِ کم‌عمق جلوی موج کند می‌شود ولی پشت آن هنوز می‌رسد، پس آب روی هم جمع می‌شود. گاهی پیش از رسیدن موج، دریا عقب می‌رود؛ این یک هشدار است!', val: 8, cam: [.5, 2.4, 8], look: [-3, .2, 0], labels: [[-3.4, 1.75, .8, 'موج بلند می‌شود'], [-4.4, .5, 2.4, 'آب عقب می‌رود']] },
      { t: 'بدو به سمت بلندی', d: 'اگر کنار دریا زلزله‌ای قوی حس کردی یا دیدی آب ناگهان عقب رفت، منتظر نمان: فوری به جای بلند برو. سونامی چند موج دارد، پس تا اعلام رسمی برنگرد.', val: 8, cam: [-1.8, 3.8, 9], look: [-5.2, .8, 0], labels: [[-6.65, 2.5, 1.1, 'جای امن و بلند']] },
    ],
    quiz: { q: 'اگر آب دریا ناگهان خیلی عقب رفت، چه کنیم؟', a: ['فوری به جای بلند برویم', 'برویم صدف جمع کنیم', 'بایستیم و تماشا کنیم'], why: 'عقب رفتن ناگهانی آب می‌تواند نشانهٔ رسیدن سونامی باشد.' },
    update(dt, t, s) {
      tt = t;
      if (s.step !== step) { const back = s.step < step; step = s.step; full = false; if (step === 0) { this_.go = false; goal = 9; xs = 9; A = 0; surge = 0; } else if (step === 1 || back || !this_.go || xs < STOP[step]) { start(STOP[step]); if (step > 2) { xs = 1.5; } } goal = STOP[step]; }
      if (this_.go) {
        up += (s.val / 10 - up) * dt * 5; A += (s.val / 10 - A) * dt * 3;
        const c = .35 + 1.5 * Math.sqrt(depth(xs) / 2.7); if (xs > goal) xs -= c * dt * (step === 3 && !full ? .7 : 1);
        if (xs < SH) { A = Math.max(0, A - dt * .55); surge += (clamp(s.val / 10) * .85 * smooth(-9, -7.6, xs) - surge) * dt * 1.6; }
      } else up += (0 - up) * dt * 2;
      if (Math.abs(up - painted) > .004) { painted = up; land.refresh(); } sea.refresh();
      ship.position.set(2, eta(2) + .02 * Math.sin(t * 2), .3); ship.rotation.z = clamp((eta(2.2) - eta(1.8)) * -1.2, -.5, .5);
      kids.forEach((k, i) => { k.position.y = h(k.position.x, k.position.z) + (step === 4 ? Math.abs(Math.sin(t * 4 + i)) * .1 : 0); });
      push.tick(dt, step === 1 ? 1 : 0); run.tick(dt, step === 2 ? 1 : 0);
    },
  };
}
